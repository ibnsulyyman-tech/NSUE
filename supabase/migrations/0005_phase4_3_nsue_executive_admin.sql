-- Phase 4.3: Fix teamspaces RLS recursion + Simplified NSUE Executive Administration
-- Additive migration (safe to run on top of 0001-0004).

-- 1. Fix teamspaces / teamspace_members mutual RLS recursion
create or replace function public.is_teamspace_member(ts_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.teamspace_members
    where teamspace_id = ts_id and user_id = auth.uid()
  );
$$;

drop policy if exists "Workspace members can view open teamspaces or joined teamspaces" on public.teamspaces;
create policy "Workspace members can view open teamspaces or joined teamspaces"
  on public.teamspaces for select
  using (
    public.is_workspace_member(workspace_id)
    and (
      access_level = 'open'
      or public.is_teamspace_member(id)
    )
  );

-- 2. Simplified NSUE Executive Assignments & Invitations
create table if not exists public.executive_assignments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  full_name text not null,
  office_name text not null,
  position_title text not null,
  role text not null default 'executive' check (role in ('general_secretary', 'president', 'executive')),
  office_page_id uuid references public.pages(id) on delete set null,
  is_active boolean not null default true,
  invited_by uuid references auth.users(id) on delete set null,
  invited_at timestamptz not null default now(),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, email)
);

create index if not exists idx_exec_assignments_ws
  on public.executive_assignments (workspace_id, is_active);

create index if not exists idx_exec_assignments_user
  on public.executive_assignments (user_id) where user_id is not null;

drop trigger if exists trg_exec_assignments_updated_at on public.executive_assignments;
create trigger trg_exec_assignments_updated_at
  before update on public.executive_assignments
  for each row execute function public.set_updated_at();

-- 3. General Secretary / Workspace Admin Helper
create or replace function public.is_general_secretary(ws_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select (
    public.is_workspace_admin(ws_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = ws_id
        and ea.user_id = auth.uid()
        and ea.role = 'general_secretary'
        and ea.is_active = true
    )
  );
$$;

-- 4. Update can_view_page & can_edit_page for General Secretary oversight & Executive Office assignment
create or replace function public.can_view_page(target_page_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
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
      -- Creator or General Secretary has access (including Trash)
      (l.id = target_page_id and l.created_by = auth.uid())
      or (l.id = target_page_id and public.is_general_secretary(l.workspace_id))
      or (
        l.deleted_at is null
        and (
          l.visibility = 'public_web'
          or exists (
            select 1 from public.executive_assignments ea
            where ea.workspace_id = l.workspace_id
              and ea.user_id = auth.uid()
              and ea.is_active = true
              and ea.office_page_id = l.id
          )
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
            and public.is_teamspace_member(l.teamspace_id)
          )
        )
      )
  );
$$;

create or replace function public.can_edit_page(target_page_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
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
        or public.is_general_secretary(l.workspace_id)
        or exists (
          select 1 from public.executive_assignments ea
          where ea.workspace_id = l.workspace_id
            and ea.user_id = auth.uid()
            and ea.is_active = true
            and ea.office_page_id = l.id
        )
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
          and public.is_teamspace_member(l.teamspace_id)
        )
      )
  );
$$;

-- 5. RLS for executive_assignments
alter table public.executive_assignments enable row level security;

create policy "Workspace members can view active executive assignments"
  on public.executive_assignments for select
  using (
    public.is_general_secretary(workspace_id)
    or (public.is_workspace_member(workspace_id) and is_active = true)
  );

create policy "General Secretary can manage executive assignments"
  on public.executive_assignments for all
  using (public.is_general_secretary(workspace_id))
  with check (public.is_general_secretary(workspace_id));

-- 6. Security Advisor Hardening: lock search_path & revoke anon RPC execution
alter function public.set_updated_at() set search_path = '';
alter function public.is_workspace_member(uuid) set search_path = '';
alter function public.is_workspace_admin(uuid) set search_path = '';
alter function public.has_page_full_access(uuid) set search_path = '';
alter function public.assign_database_record_auto_id() set search_path = '';
alter function public.can_view_database(uuid) set search_path = '';
alter function public.can_edit_database(uuid) set search_path = '';

revoke execute on function public.assign_database_record_auto_id() from anon;
revoke execute on function public.is_workspace_member(uuid) from anon;
revoke execute on function public.is_workspace_admin(uuid) from anon;
revoke execute on function public.has_page_full_access(uuid) from anon;
revoke execute on function public.can_view_page(uuid) from anon;
revoke execute on function public.can_edit_page(uuid) from anon;
revoke execute on function public.can_view_database(uuid) from anon;
revoke execute on function public.can_edit_database(uuid) from anon;
revoke execute on function public.is_teamspace_member(uuid) from anon;
revoke execute on function public.is_general_secretary(uuid) from anon;
