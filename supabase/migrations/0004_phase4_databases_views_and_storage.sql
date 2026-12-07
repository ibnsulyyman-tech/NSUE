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
