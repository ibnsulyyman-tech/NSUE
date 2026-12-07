-- Phase 4A: Teamspaces, Extended Page Columns, and Fine-Grained Page/Database Permissions
-- Supports NSUE HQ teamspace, 9 isolated Executive Offices, and restricted Finance/Enquiries pages.

-- 1. Teamspaces
create table if not exists public.teamspaces (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  icon text not null default '🏢',
  description text,
  access_level text not null default 'open' check (access_level in ('open', 'closed', 'private')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.teamspace_members (
  id uuid primary key default gen_random_uuid(),
  teamspace_id uuid not null references public.teamspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  unique (teamspace_id, user_id)
);

-- 2. Extend pages for teamspaces, templates, DB row backing, and full-text search
alter table public.pages
  add column if not exists teamspace_id uuid references public.teamspaces(id) on delete set null,
  add column if not exists database_id uuid,
  add column if not exists is_template boolean not null default false,
  add column if not exists published_slug text unique,
  add column if not exists search_vector tsvector;

create index if not exists idx_pages_teamspace
  on public.pages (workspace_id, teamspace_id, deleted_at);

create index if not exists idx_pages_search_vector
  on public.pages using gin (search_vector);

-- 3. Granular Permissions (Pages, Databases, Views)
create table if not exists public.page_permissions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  resource_type text not null default 'page' check (resource_type in ('page', 'database', 'database_view')),
  resource_id uuid not null,
  subject_type text not null check (subject_type in ('user', 'teamspace', 'workspace', 'public')),
  subject_id uuid,
  role text not null check (role in ('full_access', 'can_edit', 'can_comment', 'can_view')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (resource_type, resource_id, subject_type, subject_id)
);

create index if not exists idx_page_permissions_lookup
  on public.page_permissions (resource_type, resource_id, subject_type, subject_id);

-- Updated-at trigger for teamspaces
drop trigger if exists trg_teamspaces_updated_at on public.teamspaces;
create trigger trg_teamspaces_updated_at
  before update on public.teamspaces
  for each row execute function public.set_updated_at();

-- 4. Permission Evaluation Helpers (with recursive inheritance + private isolation break)
create or replace function public.is_workspace_admin(ws_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.has_page_full_access(target_page_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.pages p
    where p.id = target_page_id
      and (
        p.created_by = auth.uid()
        or exists (
          select 1 from public.page_permissions perm
          where perm.resource_type = 'page'
            and perm.resource_id = p.id
            and perm.subject_type = 'user'
            and perm.subject_id = auth.uid()
            and perm.role = 'full_access'
        )
      )
  );
$$;

create or replace function public.can_view_page(target_page_id uuid)
returns boolean language sql stable security definer as $$
  with recursive lineage as (
    select p.id, p.workspace_id, p.parent_id, p.teamspace_id, p.visibility, p.created_by, p.deleted_at, 1 as depth, array[p.id] as visited
    from public.pages p
    where p.id = target_page_id
    union all
    select parent.id, parent.workspace_id, parent.parent_id, parent.teamspace_id, parent.visibility, parent.created_by, parent.deleted_at, l.depth + 1, l.visited || parent.id
    from public.pages parent
    join lineage l on l.parent_id = parent.id
    where l.depth < 32
      and not (parent.id = any(l.visited))
      and l.visibility <> 'private'
      and parent.deleted_at is null
  )
  select exists (
    select 1 from lineage l
    where
      -- Creator always has access (including viewing own soft-deleted pages in Trash)
      (l.id = target_page_id and l.created_by = auth.uid())
      -- Workspace admins can view/restore soft-deleted pages in Trash
      or (l.id = target_page_id and l.deleted_at is not null and public.is_workspace_admin(l.workspace_id))
      -- Non-deleted visibility rules
      or (
        l.deleted_at is null
        and (
          l.visibility = 'public_web'
          or exists (
            select 1 from public.page_permissions perm
            where perm.resource_type = 'page'
              and perm.resource_id = l.id
              and perm.subject_type = 'user'
              and perm.subject_id = auth.uid()
          )
          or (
            l.visibility = 'workspace'
            and public.is_workspace_member(l.workspace_id)
          )
          or (
            l.teamspace_id is not null
            and l.visibility <> 'private'
            and exists (
              select 1 from public.teamspace_members tm
              where tm.teamspace_id = l.teamspace_id and tm.user_id = auth.uid()
            )
          )
        )
      )
  );
$$;

create or replace function public.can_edit_page(target_page_id uuid)
returns boolean language sql stable security definer as $$
  with recursive lineage as (
    select p.id, p.workspace_id, p.parent_id, p.teamspace_id, p.visibility, p.created_by, p.is_locked, 1 as depth, array[p.id] as visited
    from public.pages p
    where p.id = target_page_id and p.deleted_at is null
    union all
    select parent.id, parent.workspace_id, parent.parent_id, parent.teamspace_id, parent.visibility, parent.created_by, parent.is_locked, l.depth + 1, l.visited || parent.id
    from public.pages parent
    join lineage l on l.parent_id = parent.id
    where l.depth < 32
      and not (parent.id = any(l.visited))
      and l.visibility <> 'private'
      and parent.deleted_at is null
  )
  select exists (
    select 1 from lineage l
    where not exists (select 1 from public.pages tp where tp.id = target_page_id and tp.is_locked = true)
      and (
        (l.id = target_page_id and l.created_by = auth.uid())
        or exists (
          select 1 from public.page_permissions perm
          where perm.resource_type = 'page'
            and perm.resource_id = l.id
            and perm.subject_type = 'user'
            and perm.subject_id = auth.uid()
            and perm.role in ('full_access', 'can_edit')
        )
        or (
          l.visibility = 'workspace'
          and exists (
            select 1 from public.workspace_members wm
            where wm.workspace_id = l.workspace_id
              and wm.user_id = auth.uid()
              and wm.role in ('owner', 'admin', 'member')
          )
        )
        or (
          l.teamspace_id is not null
          and l.visibility <> 'private'
          and exists (
            select 1 from public.teamspace_members tm
            where tm.teamspace_id = l.teamspace_id and tm.user_id = auth.uid()
          )
        )
      )
  );
$$;

-- 5. Enable RLS & Policies
alter table public.teamspaces enable row level security;
alter table public.teamspace_members enable row level security;
alter table public.page_permissions enable row level security;

create policy "Workspace members can view open teamspaces or joined teamspaces"
  on public.teamspaces for select
  using (
    public.is_workspace_member(workspace_id)
    and (
      access_level = 'open'
      or exists (
        select 1 from public.teamspace_members tm
        where tm.teamspace_id = teamspaces.id and tm.user_id = auth.uid()
      )
    )
  );

create policy "Workspace admins can manage teamspaces"
  on public.teamspaces for all
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = teamspaces.workspace_id
        and wm.user_id = auth.uid()
        and wm.role in ('owner', 'admin')
    )
  );

create policy "Teamspace members can view teamspace roster"
  on public.teamspace_members for select
  using (
    exists (
      select 1 from public.teamspaces ts
      where ts.id = teamspace_id and public.is_workspace_member(ts.workspace_id)
    )
  );

create policy "Users can view permissions for accessible pages"
  on public.page_permissions for select
  using (
    public.is_workspace_member(workspace_id)
    and (
      (resource_type = 'page' and public.can_view_page(resource_id))
      or subject_id = auth.uid()
    )
  );

-- Fix 0001 workspace_members policy to avoid self-referential RLS recursion and allow initial owner insert
drop policy if exists "Owners and admins can manage memberships" on public.workspace_members;
create policy "Owners, admins, or workspace creators can manage memberships"
  on public.workspace_members for all
  using (public.is_workspace_admin(workspace_id))
  with check (
    public.is_workspace_admin(workspace_id)
    or (
      user_id = auth.uid()
      and role = 'owner'
      and exists (
        select 1 from public.workspaces w
        where w.id = workspace_id and w.created_by = auth.uid()
      )
    )
  );

create policy "Full-access users or workspace admins can manage permissions"
  on public.page_permissions for all
  using (
    public.is_workspace_admin(workspace_id)
    or (resource_type = 'page' and public.has_page_full_access(resource_id))
  )
  with check (
    public.is_workspace_admin(workspace_id)
    or (resource_type = 'page' and public.has_page_full_access(resource_id))
  );

-- Fix 0001 workspace & page delete policies to use unambiguous security definer admin checks
drop policy if exists "Owners and admins can update workspaces" on public.workspaces;
create policy "Owners and admins can update workspaces"
  on public.workspaces for update
  using (public.is_workspace_admin(id));

drop policy if exists "Creators or workspace admins can delete pages" on public.pages;
create policy "Creators or workspace admins can delete pages"
  on public.pages for delete
  using (
    public.is_workspace_member(workspace_id)
    and (created_by = auth.uid() or public.is_workspace_admin(workspace_id))
  );

-- Replace Phase 3 broad page select/update policies with ACL-aware policies
drop policy if exists "Users can view accessible pages" on public.pages;
drop policy if exists "Creators or shared workspace members can update pages" on public.pages;
drop policy if exists "Workspace members can view pages" on public.pages;
drop policy if exists "Workspace members can update pages" on public.pages;

create policy "Authorized users can view pages"
  on public.pages for select
  using (public.can_view_page(id));

create policy "Authorized users can update pages"
  on public.pages for update
  using (public.can_edit_page(id));
