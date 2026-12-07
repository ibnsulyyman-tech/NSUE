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
