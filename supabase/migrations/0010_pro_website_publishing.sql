-- Phase 8: PRO Website & Content Publishing System (Top Ribbon, Events, Blog, Help Articles, Public Media)

-- 1. Permission helper: PRO, President, Vice President, General Secretary
create or replace function public.can_publish_public_website(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    public.is_oversight_executive(ws_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = ws_id
        and ea.user_id = auth.uid()
        and ea.is_active = true
        and (
          ea.position_title in ('PRO 1', 'PRO 2')
          or ea.office_name ilike '%Public Relations%'
        )
    )
  );
$$;

revoke execute on function public.can_publish_public_website(uuid) from anon;
grant execute on function public.can_publish_public_website(uuid) to authenticated;

-- 2. Public Top Announcement Ribbon Settings
create table if not exists public.public_site_settings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid unique not null references public.workspaces(id) on delete cascade,
  banner_enabled boolean not null default true,
  banner_badge text not null default 'New',
  banner_text text not null default 'Welcome to NSUE — Nigerian Students Union in Egypt',
  banner_link_label text not null default 'View Events',
  banner_link_href text not null default '/events',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.public_site_settings enable row level security;

create policy "Anyone can read public site settings"
  on public.public_site_settings for select
  using (true);

create policy "PRO and leadership can manage public site settings"
  on public.public_site_settings for all
  using (public.can_publish_public_website(workspace_id))
  with check (public.can_publish_public_website(workspace_id));

-- 3. Public Posts (Events, Blog/News, Help Articles)
create table if not exists public.public_posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  kind text not null check (kind in ('event', 'blog', 'help')),
  title text not null,
  tagline text not null default '',
  body text not null default '',
  image_url text,
  category text not null default 'General',
  event_date text,
  location text,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_public_posts_kind_pub
  on public.public_posts (kind, is_published, published_at desc);

alter table public.public_posts enable row level security;

create policy "Anyone can read published public posts"
  on public.public_posts for select
  using (is_published = true or public.can_publish_public_website(workspace_id));

create policy "PRO and leadership can manage public posts"
  on public.public_posts for all
  using (public.can_publish_public_website(workspace_id))
  with check (public.can_publish_public_website(workspace_id));

drop trigger if exists trg_public_site_settings_updated_at on public.public_site_settings;
create trigger trg_public_site_settings_updated_at
  before update on public.public_site_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_public_posts_updated_at on public.public_posts;
create trigger trg_public_posts_updated_at
  before update on public.public_posts
  for each row execute function public.set_updated_at();

-- Grants for anon & authenticated
grant select on public.public_site_settings to anon, authenticated;
grant insert, update, delete on public.public_site_settings to authenticated;
grant select on public.public_posts to anon, authenticated;
grant insert, update, delete on public.public_posts to authenticated;

-- 4. Public Media Bucket for Event & Blog Photos
insert into storage.buckets (id, name, public, file_size_limit)
values ('nsue-public-media', 'nsue-public-media', true, 10485760)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for nsue-public-media" on storage.objects;
create policy "Public read access for nsue-public-media"
  on storage.objects for select
  using (bucket_id = 'nsue-public-media');

drop policy if exists "PRO and leadership can upload to nsue-public-media" on storage.objects;
create policy "PRO and leadership can upload to nsue-public-media"
  on storage.objects for insert
  with check (
    bucket_id = 'nsue-public-media'
    and exists (
      select 1 from public.workspaces w
      where public.can_publish_public_website(w.id)
    )
  );

drop policy if exists "PRO and leadership can delete from nsue-public-media" on storage.objects;
create policy "PRO and leadership can delete from nsue-public-media"
  on storage.objects for delete
  using (
    bucket_id = 'nsue-public-media'
    and exists (
      select 1 from public.workspaces w
      where public.can_publish_public_website(w.id)
    )
  );

-- 5. Seed initial ribbon row for NSUE workspace
insert into public.public_site_settings (workspace_id, banner_enabled, banner_badge, banner_text, banner_link_label, banner_link_href)
select id, true, 'New', 'NSUE Digital Administration & Student Updates', 'View Events', '/events'
from public.workspaces
where slug = 'nsue'
on conflict (workspace_id) do nothing;
