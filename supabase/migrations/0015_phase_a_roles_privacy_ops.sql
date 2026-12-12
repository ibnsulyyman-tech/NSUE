-- Phase A: 18-Executive Roster Roles & Committees, Row-Level Confidentiality,
-- Inherited Debt Ledger, Secretariat Operations (9-5 Shifts, Keys, Inventory, Suggestion Box, Compliance),
-- Live Student Support Intake, and Web Push Subscriptions.
-- Purely additive & idempotent on top of 0001-0014.

-- 1. Expand executive_assignments for Treasurer, Assistants, Representatives & Committees
alter table public.executive_assignments
  drop constraint if exists executive_assignments_role_check;

alter table public.executive_assignments
  add constraint executive_assignments_role_check
  check (role in ('general_secretary', 'president', 'executive', 'representative', 'committee_member'));

alter table public.executive_assignments
  add column if not exists committees text[] not null default '{}',
  add column if not exists assigned_university text;

-- Update can_manage_finances to explicitly include Treasurer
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
          or ea.position_title ilike '%Treasurer%'
          or ea.office_name ilike '%Financial%'
        )
    )
  );
$$;

revoke execute on function public.can_manage_finances(uuid) from public, anon;
grant execute on function public.can_manage_finances(uuid) to authenticated;

-- Update claim_executive_assignment so representatives do not receive admin privileges
create or replace function public.claim_executive_assignment()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
  v_exec record;
  v_ws_role text;
begin
  if v_uid is null or v_email = '' then
    return jsonb_build_object('claimed', false, 'reason', 'unauthenticated');
  end if;

  select * into v_exec
  from public.executive_assignments
  where lower(trim(email)) = v_email
    and is_active = true
  order by created_at asc
  limit 1;

  if not found then
    return jsonb_build_object('claimed', false, 'reason', 'not_listed');
  end if;

  update public.executive_assignments
  set user_id = v_uid,
      accepted_at = coalesce(accepted_at, now())
  where id = v_exec.id;

  v_ws_role := case when v_exec.role = 'general_secretary' then 'admin' else 'member' end;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_exec.workspace_id, v_uid, v_ws_role)
  on conflict (workspace_id, user_id) do update
    set role = case when public.workspace_members.role = 'owner' then 'owner' else excluded.role end;

  if v_exec.role <> 'representative' then
    insert into public.teamspace_members (teamspace_id, user_id, role)
    select t.id, v_uid, case when v_exec.role = 'general_secretary' then 'owner' else 'member' end
    from public.teamspaces t
    where t.workspace_id = v_exec.workspace_id
      and t.access_level = 'open'
    on conflict (teamspace_id, user_id) do nothing;
  end if;

  return jsonb_build_object(
    'claimed', true,
    'workspace_id', v_exec.workspace_id,
    'role', v_exec.role,
    'office_name', v_exec.office_name,
    'position_title', v_exec.position_title,
    'office_page_id', v_exec.office_page_id,
    'committees', v_exec.committees
  );
end;
$$;

revoke execute on function public.claim_executive_assignment() from public, anon;
grant execute on function public.claim_executive_assignment() to authenticated;

-- 2. Row-Level Confidentiality on database_records & property_values
alter table public.database_records
  add column if not exists sensitivity_level text not null default 'standard'
  check (sensitivity_level in ('standard', 'women_affairs_private', 'strictly_confidential'));

create index if not exists idx_db_records_sensitivity
  on public.database_records (database_id, sensitivity_level)
  where deleted_at is null;

create or replace function public.can_view_record(target_record_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.database_records dr
    where dr.id = target_record_id
      and (
        dr.created_by = auth.uid()
        or (
          dr.deleted_at is null
          and (
            (
              dr.sensitivity_level = 'standard'
              and (public.can_view_database(dr.database_id) or public.can_view_page(dr.page_id))
            )
            or (
              dr.sensitivity_level = 'women_affairs_private'
              and (
                public.is_oversight_executive(dr.workspace_id)
                or exists (
                  select 1 from public.executive_assignments ea
                  where ea.workspace_id = dr.workspace_id
                    and ea.user_id = auth.uid()
                    and ea.is_active = true
                    and (
                      ea.position_title ilike '%Women Affairs%'
                      or ea.office_name ilike '%Women Affairs%'
                    )
                )
              )
            )
            or (
              dr.sensitivity_level = 'strictly_confidential'
              and (
                public.is_oversight_executive(dr.workspace_id)
                or exists (
                  select 1 from public.executive_assignments ea
                  where ea.workspace_id = dr.workspace_id
                    and ea.user_id = auth.uid()
                    and ea.is_active = true
                    and (
                      'Nigerian Embassy Liaison' = any(ea.committees)
                      or 'Embassy Liaison' = any(ea.committees)
                      or ea.position_title ilike '%Embassy Liaison%'
                    )
                )
              )
            )
          )
        )
      )
  );
$$;

revoke execute on function public.can_view_record(uuid) from public, anon;
grant execute on function public.can_view_record(uuid) to authenticated;

drop policy if exists "Authorized users can view database records" on public.database_records;
create policy "Authorized users can view database records"
  on public.database_records for select
  using (created_by = auth.uid() or public.can_view_record(id));

drop policy if exists "Authorized users can view property values" on public.property_values;
create policy "Authorized users can view property values"
  on public.property_values for select
  using (public.can_view_record(record_id));

-- 3. Inherited Debt Ledger & Installments
create table if not exists public.inherited_debts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  creditor_name text not null,
  category text not null default 'Inherited Debt',
  description text,
  total_amount_egp numeric(12, 2) not null check (total_amount_egp >= 0),
  amount_paid_egp numeric(12, 2) not null default 0 check (amount_paid_egp >= 0),
  due_date date,
  status text not null default 'Pending' check (status in ('Pending', 'In Installments', 'Settled', 'Disputed')),
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.debt_installments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  debt_id uuid not null references public.inherited_debts(id) on delete cascade,
  amount_egp numeric(12, 2) not null check (amount_egp > 0),
  paid_at date not null default current_date,
  payment_method text not null default 'Cash',
  reference_note text,
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.inherited_debts enable row level security;
alter table public.debt_installments enable row level security;

drop policy if exists "Finance and oversight can manage inherited debts" on public.inherited_debts;
create policy "Finance and oversight can manage inherited debts"
  on public.inherited_debts for all
  using (public.can_manage_finances(workspace_id))
  with check (public.can_manage_finances(workspace_id));

drop policy if exists "Finance and oversight can manage debt installments" on public.debt_installments;
create policy "Finance and oversight can manage debt installments"
  on public.debt_installments for all
  using (public.can_manage_finances(workspace_id))
  with check (public.can_manage_finances(workspace_id));

drop trigger if exists trg_inherited_debts_updated_at on public.inherited_debts;
create trigger trg_inherited_debts_updated_at
  before update on public.inherited_debts
  for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.inherited_debts to authenticated;
grant select, insert, update, delete on public.debt_installments to authenticated;

-- 4. Daily Secretariat Operations (9-to-5 Shifts, Key Custody, Equipment, Suggestion Box, Compliance)
create table if not exists public.secretariat_shifts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  shift_date date not null,
  slot_label text not null default '09:00 - 17:00',
  executive_name text not null,
  executive_email text,
  class_conflict_note text,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Checked In', 'Completed', 'Covered', 'Missed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.key_custody_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  key_label text not null default 'Main Secretariat Key',
  holder_name text not null,
  holder_position text,
  handed_from text,
  status text not null default 'Held' check (status in ('Held', 'Returned to Box', 'Transferred')),
  notes text,
  logged_at timestamptz not null default now(),
  logged_by uuid references auth.users(id) on delete set null
);

create table if not exists public.equipment_inventory (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  item_name text not null,
  category text not null default 'Audio/Visual',
  condition text not null default 'Good' check (condition in ('Good', 'Needs Repair', 'Missing', 'Retired')),
  status text not null default 'In Secretariat' check (status in ('In Secretariat', 'Borrowed', 'Maintenance')),
  borrower_name text,
  borrowed_at timestamptz,
  expected_return_at date,
  notes text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.suggestion_box_reviews (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  review_date date not null default current_date,
  reviewer_name text not null,
  items_count integer not null default 0 check (items_count >= 0),
  summary text not null,
  action_taken text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.office_compliance_checks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  check_date date not null default current_date,
  checked_by text not null,
  no_seclusion_policy_ok boolean not null default true,
  emergency_safety_kit_ok boolean not null default true,
  secretariat_clean_ok boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.secretariat_shifts enable row level security;
alter table public.key_custody_logs enable row level security;
alter table public.equipment_inventory enable row level security;
alter table public.suggestion_box_reviews enable row level security;
alter table public.office_compliance_checks enable row level security;

drop policy if exists "Workspace members can view and log shifts" on public.secretariat_shifts;
create policy "Workspace members can view and log shifts"
  on public.secretariat_shifts for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can view and log key custody" on public.key_custody_logs;
create policy "Workspace members can view and log key custody"
  on public.key_custody_logs for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can manage equipment inventory" on public.equipment_inventory;
create policy "Workspace members can manage equipment inventory"
  on public.equipment_inventory for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can view and log suggestion box reviews" on public.suggestion_box_reviews;
create policy "Workspace members can view and log suggestion box reviews"
  on public.suggestion_box_reviews for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members can view and log compliance checks" on public.office_compliance_checks;
create policy "Workspace members can view and log compliance checks"
  on public.office_compliance_checks for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

grant select, insert, update, delete on public.secretariat_shifts to authenticated;
grant select, insert, update, delete on public.key_custody_logs to authenticated;
grant select, insert, update, delete on public.equipment_inventory to authenticated;
grant select, insert, update, delete on public.suggestion_box_reviews to authenticated;
grant select, insert, update, delete on public.office_compliance_checks to authenticated;

-- 5. Live Student Feedback & Issue Intake (Public /contact -> Two-Level Escalation & Arrest Alerts)
create table if not exists public.public_support_intake (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  student_phone text,
  university text not null,
  category text not null default 'General Enquiry',
  subject text not null,
  details text not null,
  is_police_arrest boolean not null default false,
  escalation_level text not null default 'Level 1: Campus Rep'
    check (escalation_level in ('Level 1: Campus Rep', 'Level 2: Executive', 'Urgent: Embassy Liaison')),
  sensitivity_level text not null default 'standard'
    check (sensitivity_level in ('standard', 'women_affairs_private', 'strictly_confidential')),
  status text not null default 'Received'
    check (status in ('Received', 'Rep Reviewing', 'Escalated', 'Embassy Alerted', 'Resolved', 'Closed')),
  assigned_to_email text,
  resolution_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.public_support_intake enable row level security;

drop policy if exists "Anyone can submit public support intake" on public.public_support_intake;
create policy "Anyone can submit public support intake"
  on public.public_support_intake for insert
  with check (true);

drop policy if exists "Authorized executives and reps can view support intake" on public.public_support_intake;
create policy "Authorized executives and reps can view support intake"
  on public.public_support_intake for select
  using (
    public.is_oversight_executive(workspace_id)
    or (
      sensitivity_level = 'standard'
      and exists (
        select 1 from public.executive_assignments ea
        where ea.workspace_id = public_support_intake.workspace_id
          and ea.user_id = auth.uid()
          and ea.is_active = true
          and (
            ea.role in ('general_secretary', 'president', 'executive')
            or (
              ea.role = 'representative'
              and (
                ea.assigned_university is null
                or lower(ea.assigned_university) = lower(public_support_intake.university)
              )
            )
          )
      )
    )
    or (
      sensitivity_level = 'women_affairs_private'
      and exists (
        select 1 from public.executive_assignments ea
        where ea.workspace_id = public_support_intake.workspace_id
          and ea.user_id = auth.uid()
          and ea.is_active = true
          and (ea.position_title ilike '%Women Affairs%' or ea.office_name ilike '%Women Affairs%')
      )
    )
    or (
      sensitivity_level = 'strictly_confidential'
      and exists (
        select 1 from public.executive_assignments ea
        where ea.workspace_id = public_support_intake.workspace_id
          and ea.user_id = auth.uid()
          and ea.is_active = true
          and (
            'Nigerian Embassy Liaison' = any(ea.committees)
            or 'Embassy Liaison' = any(ea.committees)
            or ea.position_title ilike '%Embassy Liaison%'
          )
      )
    )
  );

drop policy if exists "Authorized executives and reps can update support intake" on public.public_support_intake;
create policy "Authorized executives and reps can update support intake"
  on public.public_support_intake for update
  using (
    public.is_oversight_executive(workspace_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = public_support_intake.workspace_id
        and ea.user_id = auth.uid()
        and ea.is_active = true
    )
  );

drop trigger if exists trg_public_support_intake_updated_at on public.public_support_intake;
create trigger trg_public_support_intake_updated_at
  before update on public.public_support_intake
  for each row execute function public.set_updated_at();

grant insert on public.public_support_intake to anon, authenticated;
grant select, update on public.public_support_intake to authenticated;

-- 6. Web Push Subscriptions for PWA Mobile Alerts
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Users can manage own push subscriptions" on public.push_subscriptions;
create policy "Users can manage own push subscriptions"
  on public.push_subscriptions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Oversight can read workspace push subscriptions for alerts" on public.push_subscriptions;
create policy "Oversight can read workspace push subscriptions for alerts"
  on public.push_subscriptions for select
  using (public.is_workspace_member(workspace_id));

grant select, insert, update, delete on public.push_subscriptions to authenticated;
