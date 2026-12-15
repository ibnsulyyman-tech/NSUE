-- Phase 10: Production CMS, Navigation Governance, Security Hardening, Donation Pledges & Event Registrations

-- 1. Remove test garbage event from public_posts
delete from public.public_posts
where id = 'f0ac29c1-39de-48f8-8533-7bbd218e4729'
  and title = 'gvuhbnjmk,l';

-- 2. Security Hardening: Revoke anon & PUBLIC execute on all SECURITY DEFINER functions
do $$
declare
  fn_sig text;
  fns text[] := array[
    'public.assign_database_record_auto_id()',
    'public.can_edit_database(uuid)',
    'public.can_edit_page(uuid)',
    'public.can_publish_public_website(uuid)',
    'public.can_view_database(uuid)',
    'public.can_view_page(uuid)',
    'public.claim_executive_assignment()',
    'public.get_nsue_finance_transparency_summary(uuid)',
    'public.has_nsue_special_page_access(uuid, text, boolean)',
    'public.has_page_full_access(uuid)',
    'public.is_general_secretary(uuid)',
    'public.is_oversight_executive(uuid)',
    'public.is_teamspace_member(uuid)',
    'public.is_workspace_admin(uuid)',
    'public.is_workspace_member(uuid)',
    'public.list_nsue_office_directory(uuid)',
    'public.provision_nsue_executive(uuid, text, text, text, text, text, text, uuid)'
  ];
begin
  foreach fn_sig in array fns loop
    execute format('revoke execute on function %s from public, anon', fn_sig);
  end loop;
  -- Trigger-only function should not be callable by authenticated users via RPC
  execute 'revoke execute on function public.assign_database_record_auto_id() from authenticated';
end $$;

-- 3. Site Structure Governance helper: General Secretary & President only
create or replace function public.can_manage_site_structure(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.executive_assignments ea
    where ea.workspace_id = ws_id
      and ea.user_id = auth.uid()
      and ea.is_active = true
      and ea.role in ('general_secretary', 'president')
  );
$$;

revoke execute on function public.can_manage_site_structure(uuid) from public, anon;
grant execute on function public.can_manage_site_structure(uuid) to authenticated;

-- Helper: Financial Secretary + Oversight (for donation pledges)
create or replace function public.can_manage_finances(ws_id uuid)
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
          ea.position_title ilike '%Financial%'
          or ea.office_name ilike '%Financial%'
        )
    )
  );
$$;

revoke execute on function public.can_manage_finances(uuid) from public, anon;
grant execute on function public.can_manage_finances(uuid) to authenticated;

-- 4. Expand public_posts for News, Blog, Events, Help with Slugs, SEO, Scheduling, Tags, Authors
alter table public.public_posts
  drop constraint if exists public_posts_kind_check;

alter table public.public_posts
  add constraint public_posts_kind_check check (kind in ('news', 'blog', 'event', 'help'));

alter table public.public_posts
  add column if not exists slug text,
  add column if not exists author_name text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists is_featured boolean not null default false,
  add column if not exists is_archived boolean not null default false,
  add column if not exists scheduled_for timestamptz,
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists seo_image_url text;

-- Backfill slugs for existing posts
update public.public_posts
set slug = trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g')) || '-' || left(id::text, 6)
where slug is null or slug = '';

create unique index if not exists idx_public_posts_unique_slug
  on public.public_posts (workspace_id, kind, slug)
  where slug is not null;

-- Update public_posts SELECT RLS to respect is_archived and scheduled_for
drop policy if exists "Anyone can read published public posts" on public.public_posts;
create policy "Anyone can read published public posts"
  on public.public_posts for select
  using (
    (
      is_published = true
      and is_archived = false
      and (scheduled_for is null or scheduled_for <= now())
    )
    or public.can_publish_public_website(workspace_id)
  );

-- 5. Expand public_site_settings for Ribbon Scheduling & Homepage CMS
alter table public.public_site_settings
  add column if not exists banner_priority integer not null default 1,
  add column if not exists banner_starts_at timestamptz,
  add column if not exists banner_ends_at timestamptz,
  add column if not exists homepage_config jsonb not null default '{}'::jsonb;

-- 6. Public Navigation & Contact Settings (restricted to General Secretary & President)
create table if not exists public.public_navigation_settings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid unique not null references public.workspaces(id) on delete cascade,
  header_links jsonb not null default '[]'::jsonb,
  resources_groups jsonb not null default '{}'::jsonb,
  footer_columns jsonb not null default '[]'::jsonb,
  contact_info jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.public_navigation_settings enable row level security;

drop policy if exists "Anyone can read public navigation settings" on public.public_navigation_settings;
create policy "Anyone can read public navigation settings"
  on public.public_navigation_settings for select
  using (true);

drop policy if exists "GenSec and President can manage public navigation settings" on public.public_navigation_settings;
create policy "GenSec and President can manage public navigation settings"
  on public.public_navigation_settings for all
  using (public.can_manage_site_structure(workspace_id))
  with check (public.can_manage_site_structure(workspace_id));

drop trigger if exists trg_public_navigation_settings_updated_at on public.public_navigation_settings;
create trigger trg_public_navigation_settings_updated_at
  before update on public.public_navigation_settings
  for each row execute function public.set_updated_at();

grant select on public.public_navigation_settings to anon, authenticated;
grant insert, update, delete on public.public_navigation_settings to authenticated;

-- Seed initial navigation & contact row for NSUE workspace
insert into public.public_navigation_settings (workspace_id, header_links, resources_groups, footer_columns, contact_info)
select
  id,
  '[
    {"label":"About","href":"/docs","enabled":true},
    {"label":"News","href":"/news","enabled":true},
    {"label":"Blog","href":"/blog","enabled":true},
    {"label":"Events","href":"/events","enabled":true},
    {"label":"Donate","href":"/donate","enabled":true},
    {"label":"Contact","href":"/contact","enabled":true}
  ]'::jsonb,
  '{
    "unionFor": [
      {"label":"All Students","href":"/pricing"},
      {"label":"Campus Chapters","href":"/pricing"},
      {"label":"Executive Portal","href":"/workspace/login"}
    ],
    "discover": [
      {"label":"What''s New","href":"/news"},
      {"label":"Blog & Stories","href":"/blog"},
      {"label":"Events & Sessions","href":"/events"},
      {"label":"Union Contact","href":"/contact"}
    ],
    "learn": [
      {"label":"Administration Docs","href":"/docs"},
      {"label":"Student Help Center","href":"/help"},
      {"label":"Support & Donate","href":"/donate"}
    ]
  }'::jsonb,
  '[
    {"title":"Union","links":[{"label":"Home","href":"/"},{"label":"News & Updates","href":"/news"},{"label":"Blog & Stories","href":"/blog"},{"label":"Events","href":"/events"},{"label":"Donate","href":"/donate"}]},
    {"title":"Resources","links":[{"label":"Help Center","href":"/help"},{"label":"Administration Docs","href":"/docs"},{"label":"Membership & Chapters","href":"/pricing"},{"label":"Executive Login","href":"/workspace/login"}]},
    {"title":"About","links":[{"label":"About NSUE","href":"/docs"},{"label":"Executive Council","href":"/contact"},{"label":"Digital Infrastructure","href":"/product/dev"}]},
    {"title":"Get involved","links":[{"label":"Support a student","href":"/donate"},{"label":"Give in kind","href":"/give-in-kind"},{"label":"Contact Secretariat","href":"/contact"}]}
  ]'::jsonb,
  '{
    "email": "nsue.secretariat@gmail.com",
    "phone": "+201206958100",
    "instagram": "@nsue_egypt",
    "twitter": "@nsue_egypt",
    "facebook": "NSUE Egypt"
  }'::jsonb
from public.workspaces
where slug = 'nsue'
on conflict (workspace_id) do nothing;

-- 7. Donation Pledges Table
create table if not exists public.donation_pledges (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  amount_egp numeric not null check (amount_egp > 0),
  cause text not null default 'Where needed most',
  donor_name text,
  donor_email text not null,
  is_anonymous boolean not null default false,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'fulfilled', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.donation_pledges enable row level security;

drop policy if exists "Anyone can submit a donation pledge" on public.donation_pledges;
create policy "Anyone can submit a donation pledge"
  on public.donation_pledges for insert
  with check (amount_egp > 0 and length(trim(donor_email)) > 3);

drop policy if exists "Financial Secretary and oversight can view donation pledges" on public.donation_pledges;
create policy "Financial Secretary and oversight can view donation pledges"
  on public.donation_pledges for select
  using (public.can_manage_finances(workspace_id));

drop policy if exists "Financial Secretary and oversight can update donation pledges" on public.donation_pledges;
create policy "Financial Secretary and oversight can update donation pledges"
  on public.donation_pledges for update
  using (public.can_manage_finances(workspace_id))
  with check (public.can_manage_finances(workspace_id));

grant insert on public.donation_pledges to anon, authenticated;
grant select, update on public.donation_pledges to authenticated;

-- 8. Event Registrations Table
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  post_id uuid not null references public.public_posts(id) on delete cascade,
  full_name text not null,
  email text not null,
  university text,
  phone text,
  created_at timestamptz not null default now()
);

alter table public.event_registrations enable row level security;

drop policy if exists "Anyone can register for an event" on public.event_registrations;
create policy "Anyone can register for an event"
  on public.event_registrations for insert
  with check (length(trim(full_name)) > 1 and length(trim(email)) > 3);

drop policy if exists "PRO and leadership can view event registrations" on public.event_registrations;
create policy "PRO and leadership can view event registrations"
  on public.event_registrations for select
  using (public.can_publish_public_website(workspace_id));

grant insert on public.event_registrations to anon, authenticated;
grant select on public.event_registrations to authenticated;

-- 9. Public Executive Directory RPC (returns only non-sensitive public profile fields)
create or replace function public.get_public_executive_directory()
returns table (
  full_name text,
  office_name text,
  position_title text
)
language sql
stable
security definer
set search_path = ''
as $$
  select ea.full_name, ea.office_name, ea.position_title
  from public.executive_assignments ea
  join public.workspaces w on w.id = ea.workspace_id
  where w.slug = 'nsue'
    and ea.is_active = true
    and ea.email not like '%.test@nsue.local'
  order by
    case ea.position_title
      when 'President' then 1
      when 'Vice President' then 2
      when 'General Secretary' then 3
      when 'Education Secretary 1' then 4
      when 'Education Secretary 2' then 5
      when 'PRO 1' then 6
      when 'PRO 2' then 7
      when 'Financial Secretary' then 8
      when 'International Affairs Secretary' then 9
      when 'Women Affairs Secretary' then 10
      when 'Social Secretary' then 11
      when 'Sports Secretary' then 12
      else 99
    end;
$$;

grant execute on function public.get_public_executive_directory() to anon, authenticated;
