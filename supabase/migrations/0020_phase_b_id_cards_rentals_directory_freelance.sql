-- Phase B: Online ID Card InstaPay Portal (Private Proofs), Secretariat Rentals & 2-Free-Slot Quota,
-- Searchable Student Business Directory (100 EGP/mo), and Freelancing Hub

-- 1. Role Helpers
create or replace function public.can_manage_id_cards(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    public.is_oversight_executive(ws_id)
    or public.can_manage_finances(ws_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = ws_id
        and ea.user_id = auth.uid()
        and ea.is_active = true
        and (
          ea.position_title ilike '%Education%'
          or ea.office_name ilike '%Education%'
          or 'Identity Card Committee' = any(ea.committees)
        )
    )
  );
$$;

revoke execute on function public.can_manage_id_cards(uuid) from public, anon;
grant execute on function public.can_manage_id_cards(uuid) to authenticated;

create or replace function public.can_manage_directory_and_freelance(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    public.is_oversight_executive(ws_id)
    or public.can_manage_finances(ws_id)
    or public.can_publish_public_website(ws_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = ws_id
        and ea.user_id = auth.uid()
        and ea.is_active = true
        and (
          ea.position_title ilike '%Education%'
          or ea.office_name ilike '%Education%'
        )
    )
  );
$$;

revoke execute on function public.can_manage_directory_and_freelance(uuid) from public, anon;
grant execute on function public.can_manage_directory_and_freelance(uuid) to authenticated;

-- 2. Private Supabase Storage Bucket for Student ID Card & InstaPay Receipts
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nsue-id-proofs',
  'nsue-id-proofs',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = 8388608,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

drop policy if exists "Public can upload ID payment proofs into workspace folder" on storage.objects;
create policy "Public can upload ID payment proofs into workspace folder"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'nsue-id-proofs'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and exists (
      select 1 from public.workspaces w
      where w.id = split_part(name, '/', 1)::uuid
    )
  );

drop policy if exists "Authorized executives can inspect ID payment proofs" on storage.objects;
create policy "Authorized executives can inspect ID payment proofs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'nsue-id-proofs'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and public.can_manage_id_cards(split_part(name, '/', 1)::uuid)
  );

drop policy if exists "Authorized executives can delete ID payment proofs" on storage.objects;
create policy "Authorized executives can delete ID payment proofs"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'nsue-id-proofs'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and public.can_manage_id_cards(split_part(name, '/', 1)::uuid)
  );

-- 3. Online Student ID Card Applications
create table if not exists public.id_card_applications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  reference_code text not null unique,
  full_name text not null,
  email text not null,
  phone text,
  university text not null,
  faculty_or_level text,
  nationality text not null default 'Nigerian',
  passport_or_iqama_last4 text,
  card_fee_egp numeric(10,2) not null default 150,
  payment_mode text not null default 'pay_later' check (payment_mode in ('pay_now_instapay', 'pay_later')),
  instapay_reference text,
  proof_storage_path text,
  payment_status text not null default 'Awaiting Payment' check (payment_status in ('Awaiting Payment', 'Proof Submitted', 'Verified by Treasurer', 'Rejected')),
  card_status text not null default 'Registered' check (card_status in ('Registered', 'In Print Queue', 'Printed', 'Issued')),
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_id_card_applications_ws_created
  on public.id_card_applications (workspace_id, created_at desc);

alter table public.id_card_applications enable row level security;

drop policy if exists "Public can submit ID card applications" on public.id_card_applications;
create policy "Public can submit ID card applications"
  on public.id_card_applications for insert
  to anon, authenticated
  with check (
    payment_status in ('Awaiting Payment', 'Proof Submitted')
    and card_status = 'Registered'
  );

drop policy if exists "Authorized executives can view ID card applications" on public.id_card_applications;
create policy "Authorized executives can view ID card applications"
  on public.id_card_applications for select
  to authenticated
  using (public.can_manage_id_cards(workspace_id));

drop policy if exists "Authorized executives can update ID card applications" on public.id_card_applications;
create policy "Authorized executives can update ID card applications"
  on public.id_card_applications for update
  to authenticated
  using (public.can_manage_id_cards(workspace_id))
  with check (public.can_manage_id_cards(workspace_id));

drop policy if exists "Authorized executives can delete ID card applications" on public.id_card_applications;
create policy "Authorized executives can delete ID card applications"
  on public.id_card_applications for delete
  to authenticated
  using (public.can_manage_id_cards(workspace_id));

-- Secure student self-service lookup + proof attachment by matching BOTH reference_code and email
create or replace function public.lookup_nsue_id_card_application(
  p_reference_code text,
  p_email text
)
returns table (
  id uuid,
  reference_code text,
  full_name text,
  university text,
  card_fee_egp numeric,
  payment_mode text,
  instapay_reference text,
  payment_status text,
  card_status text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.id,
    a.reference_code,
    a.full_name,
    a.university,
    a.card_fee_egp,
    a.payment_mode,
    a.instapay_reference,
    a.payment_status,
    a.card_status,
    a.created_at
  from public.id_card_applications a
  where upper(trim(a.reference_code)) = upper(trim(coalesce(p_reference_code, '')))
    and lower(trim(a.email)) = lower(trim(coalesce(p_email, '')))
  limit 1;
$$;

revoke all on function public.lookup_nsue_id_card_application(text, text) from public;
grant execute on function public.lookup_nsue_id_card_application(text, text) to anon, authenticated;

create or replace function public.submit_nsue_id_card_proof(
  p_reference_code text,
  p_email text,
  p_instapay_reference text,
  p_proof_storage_path text
)
returns table (
  id uuid,
  reference_code text,
  payment_status text,
  card_status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_row public.id_card_applications%rowtype;
begin
  update public.id_card_applications a
  set payment_mode = 'pay_now_instapay',
      instapay_reference = coalesce(nullif(trim(p_instapay_reference), ''), a.instapay_reference),
      proof_storage_path = coalesce(nullif(trim(p_proof_storage_path), ''), a.proof_storage_path),
      payment_status = 'Proof Submitted',
      updated_at = now()
  where upper(trim(a.reference_code)) = upper(trim(coalesce(p_reference_code, '')))
    and lower(trim(a.email)) = lower(trim(coalesce(p_email, '')))
    and a.payment_status <> 'Verified by Treasurer'
  returning a.* into updated_row;

  if updated_row.id is null then
    return;
  end if;

  return query
    select updated_row.id, updated_row.reference_code, updated_row.payment_status, updated_row.card_status;
end;
$$;

revoke all on function public.submit_nsue_id_card_proof(text, text, text, text) from public;
grant execute on function public.submit_nsue_id_card_proof(text, text, text, text) to anon, authenticated;

create or replace function public.create_nsue_id_card_application(
  p_workspace_id uuid,
  p_reference_code text,
  p_full_name text,
  p_email text,
  p_phone text,
  p_university text,
  p_faculty_or_level text,
  p_passport_or_iqama_last4 text,
  p_payment_mode text,
  p_instapay_reference text,
  p_proof_storage_path text
)
returns table (
  id uuid,
  reference_code text,
  full_name text,
  university text,
  card_fee_egp numeric,
  payment_mode text,
  payment_status text,
  card_status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_row public.id_card_applications%rowtype;
  v_mode text := case when p_payment_mode = 'pay_now_instapay' then 'pay_now_instapay' else 'pay_later' end;
  v_pay_status text := case
    when v_mode = 'pay_now_instapay' and (nullif(trim(p_instapay_reference), '') is not null or nullif(trim(p_proof_storage_path), '') is not null)
      then 'Proof Submitted'
    else 'Awaiting Payment'
  end;
begin
  insert into public.id_card_applications (
    workspace_id,
    reference_code,
    full_name,
    email,
    phone,
    university,
    faculty_or_level,
    passport_or_iqama_last4,
    payment_mode,
    instapay_reference,
    proof_storage_path,
    payment_status,
    card_status
  ) values (
    p_workspace_id,
    upper(trim(p_reference_code)),
    trim(p_full_name),
    lower(trim(p_email)),
    nullif(trim(p_phone), ''),
    trim(p_university),
    nullif(trim(p_faculty_or_level), ''),
    nullif(left(trim(coalesce(p_passport_or_iqama_last4, '')), 4), ''),
    v_mode,
    nullif(trim(p_instapay_reference), ''),
    nullif(trim(p_proof_storage_path), ''),
    v_pay_status,
    'Registered'
  )
  returning * into inserted_row;

  return query
    select
      inserted_row.id,
      inserted_row.reference_code,
      inserted_row.full_name,
      inserted_row.university,
      inserted_row.card_fee_egp,
      inserted_row.payment_mode,
      inserted_row.payment_status,
      inserted_row.card_status,
      inserted_row.created_at;
end;
$$;

revoke all on function public.create_nsue_id_card_application(uuid, text, text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.create_nsue_id_card_application(uuid, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- 4. Secretariat Rentals & 2-Free-Slot Monthly Quota Tracker
create table if not exists public.secretariat_rentals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  organizer_name text not null,
  organizer_type text not null check (organizer_type in ('Nigerian State Union', 'External Union / Organization', 'NSUE Committee')),
  contact_name text,
  contact_phone text,
  event_title text not null,
  booking_date date not null,
  start_time text not null default '10:00',
  end_time text not null default '12:00',
  hours_booked numeric(5,2) not null default 2,
  monthly_slot_number integer not null default 1,
  is_free_quota_slot boolean not null default false,
  rental_fee_egp numeric(10,2) not null default 0,
  refundable_deposit_egp numeric(10,2) not null default 0,
  deposit_status text not null default 'Not Required' check (deposit_status in ('Not Required', 'Held', 'Refunded', 'Forfeited')),
  payment_status text not null default 'Waived (Free Quota)' check (payment_status in ('Waived (Free Quota)', 'Pending', 'Paid')),
  booking_status text not null default 'Confirmed' check (booking_status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  notes text,
  logged_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_secretariat_rentals_ws_date
  on public.secretariat_rentals (workspace_id, booking_date desc);

alter table public.secretariat_rentals enable row level security;

drop policy if exists "Workspace members can view secretariat rentals" on public.secretariat_rentals;
create policy "Workspace members can view secretariat rentals"
  on public.secretariat_rentals for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Oversight and finance can insert secretariat rentals" on public.secretariat_rentals;
create policy "Oversight and finance can insert secretariat rentals"
  on public.secretariat_rentals for insert
  to authenticated
  with check (public.is_oversight_executive(workspace_id) or public.can_manage_finances(workspace_id));

drop policy if exists "Oversight and finance can update secretariat rentals" on public.secretariat_rentals;
create policy "Oversight and finance can update secretariat rentals"
  on public.secretariat_rentals for update
  to authenticated
  using (public.is_oversight_executive(workspace_id) or public.can_manage_finances(workspace_id))
  with check (public.is_oversight_executive(workspace_id) or public.can_manage_finances(workspace_id));

drop policy if exists "Oversight and finance can delete secretariat rentals" on public.secretariat_rentals;
create policy "Oversight and finance can delete secretariat rentals"
  on public.secretariat_rentals for delete
  to authenticated
  using (public.is_oversight_executive(workspace_id) or public.can_manage_finances(workspace_id));

-- 5. Searchable Nigerian Student Business Directory (100 EGP/month listings)
create table if not exists public.business_directory_listings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  business_name text not null,
  owner_name text not null,
  category text not null,
  city_or_campus text not null default 'Cairo',
  description text not null,
  whatsapp_or_phone text not null,
  instagram_or_website text,
  monthly_fee_egp numeric(10,2) not null default 100,
  instapay_reference text,
  subscription_status text not null default 'Pending Approval' check (subscription_status in ('Pending Approval', 'Active (100 EGP/mo)', 'Expired', 'Paused')),
  paid_until date,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_directory_ws_approved
  on public.business_directory_listings (workspace_id, is_approved, created_at desc);

alter table public.business_directory_listings enable row level security;

drop policy if exists "Public can read active approved business listings" on public.business_directory_listings;
create policy "Public can read active approved business listings"
  on public.business_directory_listings for select
  to anon, authenticated
  using (
    (is_approved = true and subscription_status = 'Active (100 EGP/mo)')
    or public.can_manage_directory_and_freelance(workspace_id)
  );

drop policy if exists "Public can submit business directory listings" on public.business_directory_listings;
create policy "Public can submit business directory listings"
  on public.business_directory_listings for insert
  to anon, authenticated
  with check (
    is_approved = false
    and subscription_status = 'Pending Approval'
  );

drop policy if exists "Moderators can update business directory listings" on public.business_directory_listings;
create policy "Moderators can update business directory listings"
  on public.business_directory_listings for update
  to authenticated
  using (public.can_manage_directory_and_freelance(workspace_id))
  with check (public.can_manage_directory_and_freelance(workspace_id));

drop policy if exists "Moderators can delete business directory listings" on public.business_directory_listings;
create policy "Moderators can delete business directory listings"
  on public.business_directory_listings for delete
  to authenticated
  using (public.can_manage_directory_and_freelance(workspace_id));

-- 6. Freelancing Hub Profiles
create table if not exists public.freelance_profiles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  full_name text not null,
  headline text not null,
  skill_category text not null,
  skills text[] not null default '{}',
  university text not null,
  rate_egp_or_note text,
  availability text not null default 'Available for Gigs',
  portfolio_url text,
  contact_whatsapp_or_email text not null,
  bio text not null,
  is_approved boolean not null default false,
  status text not null default 'Pending Review' check (status in ('Pending Review', 'Approved', 'Paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_freelance_profiles_ws_approved
  on public.freelance_profiles (workspace_id, is_approved, created_at desc);

alter table public.freelance_profiles enable row level security;

drop policy if exists "Public can read approved freelance profiles" on public.freelance_profiles;
create policy "Public can read approved freelance profiles"
  on public.freelance_profiles for select
  to anon, authenticated
  using (
    (is_approved = true and status = 'Approved')
    or public.can_manage_directory_and_freelance(workspace_id)
  );

drop policy if exists "Public can submit freelance profiles" on public.freelance_profiles;
create policy "Public can submit freelance profiles"
  on public.freelance_profiles for insert
  to anon, authenticated
  with check (
    is_approved = false
    and status = 'Pending Review'
  );

drop policy if exists "Moderators can update freelance profiles" on public.freelance_profiles;
create policy "Moderators can update freelance profiles"
  on public.freelance_profiles for update
  to authenticated
  using (public.can_manage_directory_and_freelance(workspace_id))
  with check (public.can_manage_directory_and_freelance(workspace_id));

drop policy if exists "Moderators can delete freelance profiles" on public.freelance_profiles;
create policy "Moderators can delete freelance profiles"
  on public.freelance_profiles for delete
  to authenticated
  using (public.can_manage_directory_and_freelance(workspace_id));

-- Grants
grant select, insert, update, delete on public.id_card_applications to authenticated;
revoke select on public.id_card_applications from anon;

grant select, insert, update, delete on public.secretariat_rentals to authenticated;

grant select, insert, update, delete on public.business_directory_listings to authenticated;
grant select, insert on public.business_directory_listings to anon;

grant select, insert, update, delete on public.freelance_profiles to authenticated;
grant select, insert on public.freelance_profiles to anon;
