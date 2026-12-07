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
