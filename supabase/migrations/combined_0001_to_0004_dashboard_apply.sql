-- Combined Ordered Migration Script (0001 -> 0004) for mtqzvjshhtrsbcdxzebc

-- ============================================================
-- BEGIN: 0001_phase3_workspaces_and_pages.sql
-- ============================================================

-- Phase 3: Core Workspace & Page Management Schema (Supabase PostgreSQL + RLS)
-- Domain-agnostic multi-tenant workspace & recursive page hierarchy.

create extension if not exists "pgcrypto";

-- 1. Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name varchar(65) not null,
  icon text not null default '🏢',
  slug text unique not null,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'plus', 'business', 'enterprise')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 2. Workspace Members
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'guest')),
  joined_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- 3. Pages (recursive hierarchy + metadata + soft delete / archive)
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  parent_id uuid references public.pages(id) on delete set null,
  section text not null default 'private' check (section in ('private', 'shared')),
  visibility text not null default 'private' check (visibility in ('private', 'workspace', 'shared_explicit', 'public_web')),
  title text not null default 'Untitled',
  icon text not null default '📄',
  cover text,
  appearance jsonb not null default '{"font":"default","smallText":false,"fullWidth":false}'::jsonb,
  is_locked boolean not null default false,
  is_archived boolean not null default false,
  position text not null default 'a0',
  created_by uuid not null references auth.users(id) on delete restrict,
  last_edited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references auth.users(id) on delete set null
);

-- 4. Per-user Favorites
create table if not exists public.page_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid not null references public.pages(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, page_id)
);

-- 5. Per-user Recent Visits
create table if not exists public.page_visits (
  user_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid not null references public.pages(id) on delete cascade,
  visited_at timestamptz not null default now(),
  primary key (user_id, page_id)
);

-- Indexes for fast sidebar hydration & Trash queries
create index if not exists idx_pages_workspace_tree
  on public.pages (workspace_id, deleted_at, parent_id, position);

create index if not exists idx_workspace_members_user
  on public.workspace_members (user_id, workspace_id);

-- Updated-at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_workspaces_updated_at on public.workspaces;
create trigger trg_workspaces_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

drop trigger if exists trg_pages_updated_at on public.pages;
create trigger trg_pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- Helper: check workspace membership
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = auth.uid()
  );
$$;

-- Enable Row Level Security on all exposed tables
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.pages enable row level security;
alter table public.page_favorites enable row level security;
alter table public.page_visits enable row level security;

-- RLS Policies
create policy "Members can view their workspaces"
  on public.workspaces for select
  using (public.is_workspace_member(id));

create policy "Authenticated users can create workspaces"
  on public.workspaces for insert
  with check (auth.uid() = created_by);

create policy "Owners and admins can update workspaces"
  on public.workspaces for update
  using (exists (
    select 1 from public.workspace_members
    where workspace_id = id and user_id = auth.uid() and role in ('owner', 'admin')
  ));

create policy "Members can view workspace memberships"
  on public.workspace_members for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and admins can manage memberships"
  on public.workspace_members for all
  using (exists (
    select 1 from public.workspace_members m
    where m.workspace_id = workspace_id and m.user_id = auth.uid() and m.role in ('owner', 'admin')
  ));

create policy "Users can view accessible pages"
  on public.pages for select
  using (
    public.is_workspace_member(workspace_id)
    and (section = 'shared' or created_by = auth.uid())
  );

create policy "Members can create pages in their workspaces"
  on public.pages for insert
  with check (
    public.is_workspace_member(workspace_id)
    and auth.uid() = created_by
  );

create policy "Creators or shared workspace members can update pages"
  on public.pages for update
  using (
    public.is_workspace_member(workspace_id)
    and (section = 'shared' or created_by = auth.uid())
  );

create policy "Creators or workspace admins can delete pages"
  on public.pages for delete
  using (
    public.is_workspace_member(workspace_id)
    and (created_by = auth.uid() or exists (
      select 1 from public.workspace_members m
      where m.workspace_id = workspace_id and m.user_id = auth.uid() and m.role in ('owner', 'admin')
    ))
  );

create policy "Users manage their own favorites"
  on public.page_favorites for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users manage their own visits"
  on public.page_visits for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());


-- ============================================================
-- BEGIN: 0002_phase4_teamspaces_and_permissions.sql
-- ============================================================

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


-- ============================================================
-- BEGIN: 0003_phase4_blocks_engine.sql
-- ============================================================

-- Phase 4B: Generic Notion-Style Block Engine & Version Snapshots
-- Supports nested blocks (callouts, toggles, columns, tables, lists, mentions, linked_database_view).

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  page_id uuid not null references public.pages(id) on delete cascade,
  parent_block_id uuid references public.blocks(id) on delete cascade,
  type varchar(48) not null check (type in (
    'text', 'heading_1', 'heading_2', 'heading_3', 'heading_4',
    'bulleted_list', 'numbered_list', 'to_do', 'toggle', 'quote',
    'divider', 'callout', 'code', 'table', 'table_row',
    'column_list', 'column', 'synced_block', 'equation',
    'image', 'video', 'audio', 'file', 'bookmark', 'embed',
    'linked_database_view', 'child_page', 'child_database',
    'toc', 'breadcrumb'
  )),
  position text not null default 'a0',
  content jsonb not null default '{}'::jsonb,
  format jsonb not null default '{}'::jsonb,
  search_text text not null default '',
  version integer not null default 1,
  created_by uuid not null references auth.users(id) on delete restrict,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_blocks_page_tree
  on public.blocks (page_id, parent_block_id, deleted_at, position);

create index if not exists idx_blocks_search_text
  on public.blocks using gin (to_tsvector('english', coalesce(search_text, '')));

drop trigger if exists trg_blocks_updated_at on public.blocks;
create trigger trg_blocks_updated_at
  before update on public.blocks
  for each row execute function public.set_updated_at();

create table if not exists public.block_versions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  snapshot_number integer not null,
  blocks_snapshot jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (page_id, snapshot_number)
);

-- Enable RLS
alter table public.blocks enable row level security;
alter table public.block_versions enable row level security;

create policy "Users who can view page can view blocks"
  on public.blocks for select
  using (public.can_view_page(page_id));

create policy "Users who can edit page can insert blocks"
  on public.blocks for insert
  with check (public.can_edit_page(page_id) and auth.uid() = created_by);

create policy "Users who can edit page can update blocks"
  on public.blocks for update
  using (public.can_edit_page(page_id));

create policy "Users who can edit page can delete blocks"
  on public.blocks for delete
  using (public.can_edit_page(page_id));

create policy "Users who can view page can view block versions"
  on public.block_versions for select
  using (public.can_view_page(page_id));

create policy "Users who can edit page can create block versions"
  on public.block_versions for insert
  with check (public.can_edit_page(page_id));


-- ============================================================
-- BEGIN: 0004_phase4_databases_views_and_storage.sql
-- ============================================================

-- Phase 4C: Relational Databases, Typed Properties, Views, Relations, Rollups & Supabase Storage
-- Supports all 13 NSUE databases, 200 properties, 83 views (table, board, calendar, timeline, list),
-- inline linked database views, auto-increment IDs (CASE-#), and private Supabase Storage attachments.

-- 1. Databases
create table if not exists public.databases (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  host_page_id uuid references public.pages(id) on delete set null,
  title text not null default 'Untitled Database',
  icon text not null default '🗄️',
  description text,
  is_inline boolean not null default false,
  is_locked boolean not null default false,
  default_template_id uuid references public.pages(id) on delete set null,
  auto_id_prefix text,
  next_auto_id bigint not null default 1,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Wire pages.database_id FK (added in 0002)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'fk_pages_database_id'
  ) then
    alter table public.pages
      add constraint fk_pages_database_id
      foreign key (database_id) references public.databases(id) on delete set null;
  end if;
end $$;

-- 2. Database Properties (Typed Schema Columns)
create table if not exists public.database_properties (
  id uuid primary key default gen_random_uuid(),
  database_id uuid not null references public.databases(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  slug text not null,
  type text not null check (type in (
    'title', 'text', 'number', 'select', 'multi_select', 'status',
    'date', 'person', 'file', 'checkbox', 'url', 'email', 'phone_number',
    'auto_increment_id', 'relation', 'rollup', 'formula',
    'created_time', 'created_by', 'last_edited_time', 'last_edited_by'
  )),
  position text not null default 'a0',
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (database_id, slug)
);

-- 3. Database Views (Primary & Linked Views across Table, Board, Calendar, Timeline, List)
create table if not exists public.database_views (
  id uuid primary key default gen_random_uuid(),
  database_id uuid not null references public.databases(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  host_block_id uuid references public.blocks(id) on delete cascade,
  name text not null default 'Default view',
  layout text not null default 'table' check (layout in (
    'table', 'board', 'calendar', 'timeline', 'list', 'gallery', 'chart'
  )),
  position text not null default 'a0',
  peek_mode text not null default 'side' check (peek_mode in ('side', 'center', 'full')),
  load_limit integer not null default 50,
  visible_properties jsonb not null default '[]'::jsonb,
  filter_config jsonb not null default '{"operator":"and","filters":[]}'::jsonb,
  sort_config jsonb not null default '[]'::jsonb,
  group_config jsonb,
  layout_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 4. Database Records (Each record is backed by a page in public.pages)
create table if not exists public.database_records (
  id uuid primary key default gen_random_uuid(),
  database_id uuid not null references public.databases(id) on delete cascade,
  page_id uuid unique not null references public.pages(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  auto_id bigint,
  position text not null default 'a0',
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Atomic auto-increment sequence per database (supports Case ID: CASE-1, CASE-2, ...)
create or replace function public.assign_database_record_auto_id()
returns trigger language plpgsql security definer as $$
declare
  allocated_id bigint;
begin
  if new.auto_id is null then
    update public.databases
      set next_auto_id = next_auto_id + 1
      where id = new.database_id
      returning next_auto_id - 1 into allocated_id;
    new.auto_id := allocated_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_database_records_auto_id on public.database_records;
create trigger trg_database_records_auto_id
  before insert on public.database_records
  for each row execute function public.assign_database_record_auto_id();

-- 5. Typed Property Values (Sparse Columns + JSONB)
create table if not exists public.property_values (
  record_id uuid not null references public.database_records(id) on delete cascade,
  property_id uuid not null references public.database_properties(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  value_text text,
  value_number double precision,
  value_boolean boolean,
  value_date_start timestamptz,
  value_date_end timestamptz,
  value_json jsonb,
  updated_at timestamptz not null default now(),
  primary key (record_id, property_id)
);

-- 6. Cross-Database Relations
create table if not exists public.database_relations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  source_record_id uuid not null references public.database_records(id) on delete cascade,
  source_property_id uuid not null references public.database_properties(id) on delete cascade,
  target_record_id uuid not null references public.database_records(id) on delete cascade,
  position text not null default 'a0',
  created_at timestamptz not null default now(),
  unique (source_record_id, source_property_id, target_record_id)
);

-- 7. Files & Attachments Metadata (backed by Supabase Storage)
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  page_id uuid references public.pages(id) on delete set null,
  record_id uuid references public.database_records(id) on delete set null,
  property_id uuid references public.database_properties(id) on delete set null,
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  storage_bucket text not null default 'nsue-attachments',
  storage_path text not null unique,
  filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  checksum text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Indexes for fast view filtering, sorting, and relation traversal
create index if not exists idx_db_props_db on public.database_properties (database_id, deleted_at, position);
create index if not exists idx_db_views_db on public.database_views (database_id, deleted_at, position);
create index if not exists idx_db_views_host_block on public.database_views (host_block_id) where host_block_id is not null;
create index if not exists idx_db_records_db on public.database_records (database_id, deleted_at, position);
create index if not exists idx_prop_values_text on public.property_values (property_id, value_text);
create index if not exists idx_prop_values_number on public.property_values (property_id, value_number);
create index if not exists idx_prop_values_date on public.property_values (property_id, value_date_start);
create index if not exists idx_prop_values_json on public.property_values using gin (value_json);
create index if not exists idx_db_relations_source on public.database_relations (source_record_id, source_property_id);
create index if not exists idx_db_relations_target on public.database_relations (target_record_id);
create index if not exists idx_files_workspace_page on public.files (workspace_id, page_id, deleted_at);

-- Updated-at triggers
drop trigger if exists trg_databases_updated_at on public.databases;
create trigger trg_databases_updated_at before update on public.databases for each row execute function public.set_updated_at();
drop trigger if exists trg_db_props_updated_at on public.database_properties;
create trigger trg_db_props_updated_at before update on public.database_properties for each row execute function public.set_updated_at();
drop trigger if exists trg_db_views_updated_at on public.database_views;
create trigger trg_db_views_updated_at before update on public.database_views for each row execute function public.set_updated_at();
drop trigger if exists trg_db_records_updated_at on public.database_records;
create trigger trg_db_records_updated_at before update on public.database_records for each row execute function public.set_updated_at();
drop trigger if exists trg_prop_values_updated_at on public.property_values;
create trigger trg_prop_values_updated_at before update on public.property_values for each row execute function public.set_updated_at();

-- 8. Database Access Helpers
create or replace function public.can_view_database(target_db_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.databases d
    where d.id = target_db_id
      and d.deleted_at is null
      and (
        (d.host_page_id is not null and public.can_view_page(d.host_page_id))
        or exists (
          select 1 from public.page_permissions perm
          where perm.resource_type = 'database'
            and perm.resource_id = d.id
            and perm.subject_type = 'user'
            and perm.subject_id = auth.uid()
        )
      )
  );
$$;

create or replace function public.can_edit_database(target_db_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.databases d
    where d.id = target_db_id
      and d.deleted_at is null
      and d.is_locked = false
      and (
        (d.host_page_id is not null and public.can_edit_page(d.host_page_id))
        or exists (
          select 1 from public.page_permissions perm
          where perm.resource_type = 'database'
            and perm.resource_id = d.id
            and perm.subject_type = 'user'
            and perm.subject_id = auth.uid()
            and perm.role in ('full_access', 'can_edit')
        )
      )
  );
$$;

-- 9. Enable RLS on all database & storage metadata tables
alter table public.databases enable row level security;
alter table public.database_properties enable row level security;
alter table public.database_views enable row level security;
alter table public.database_records enable row level security;
alter table public.property_values enable row level security;
alter table public.database_relations enable row level security;
alter table public.files enable row level security;

create policy "Authorized users can view databases"
  on public.databases for select using (public.can_view_database(id));
create policy "Authorized users can manage databases"
  on public.databases for all using (
    public.is_workspace_member(workspace_id)
    and (host_page_id is null or public.can_edit_page(host_page_id))
  );

create policy "Authorized users can view database properties"
  on public.database_properties for select using (public.can_view_database(database_id));
create policy "Authorized users can manage database properties"
  on public.database_properties for all using (public.can_edit_database(database_id));

create policy "Authorized users can view database views"
  on public.database_views for select using (public.can_view_database(database_id));
create policy "Authorized users can manage database views"
  on public.database_views for all using (public.can_edit_database(database_id));

create policy "Authorized users can view database records"
  on public.database_records for select using (
    public.can_view_database(database_id) or public.can_view_page(page_id)
  );
create policy "Authorized users can manage database records"
  on public.database_records for all using (
    public.can_edit_database(database_id) or public.can_edit_page(page_id)
  );

create policy "Authorized users can view property values"
  on public.property_values for select using (
    exists (
      select 1 from public.database_records r
      where r.id = record_id and (public.can_view_database(r.database_id) or public.can_view_page(r.page_id))
    )
  );
create policy "Authorized users can manage property values"
  on public.property_values for all using (
    exists (
      select 1 from public.database_records r
      where r.id = record_id and (public.can_edit_database(r.database_id) or public.can_edit_page(r.page_id))
    )
  );

create policy "Authorized users can view database relations"
  on public.database_relations for select using (
    exists (
      select 1 from public.database_records r
      where r.id = source_record_id and public.can_view_database(r.database_id)
    )
  );
create policy "Authorized users can manage database relations"
  on public.database_relations for all using (
    exists (
      select 1 from public.database_records r
      where r.id = source_record_id and public.can_edit_database(r.database_id)
    )
  );

create policy "Authorized users can view files"
  on public.files for select using (
    public.is_workspace_member(workspace_id)
    and (page_id is null or public.can_view_page(page_id))
  );
create policy "Authorized users can upload files"
  on public.files for insert with check (
    public.is_workspace_member(workspace_id)
    and auth.uid() = uploaded_by
    and (page_id is null or public.can_edit_page(page_id))
  );
create policy "Authorized users can update/delete files"
  on public.files for update using (
    auth.uid() = uploaded_by or (page_id is not null and public.can_edit_page(page_id))
  );

-- 10. Private Supabase Storage Bucket & Object Policies
insert into storage.buckets (id, name, public, file_size_limit)
values ('nsue-attachments', 'nsue-attachments', false, 52428800)
on conflict (id) do nothing;

create policy "Authenticated workspace members can read authorized attachments"
  on storage.objects for select
  using (
    bucket_id = 'nsue-attachments'
    and exists (
      select 1 from public.files f
      where f.storage_path = storage.objects.name
        and f.deleted_at is null
        and (f.page_id is null or public.can_view_page(f.page_id))
    )
  );

create policy "Authenticated users can upload attachments"
  on storage.objects for insert
  with check (
    bucket_id = 'nsue-attachments'
    and auth.uid() is not null
  );

