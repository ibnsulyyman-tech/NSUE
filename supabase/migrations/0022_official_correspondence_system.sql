-- Migration 0022: NSUE Official Letterhead & Correspondence Management System
-- Adds official_letters, letter_sequences, letter_audit_logs, immutability triggers,
-- private PDF archive bucket, and strict role-based RLS.

-- 1. Role helper functions
create or replace function public.is_president(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.executive_assignments ea
    where ea.workspace_id = ws_id
      and ea.user_id = auth.uid()
      and ea.is_active = true
      and (ea.role = 'president' or ea.position_title = 'President')
  );
$$;

revoke execute on function public.is_president(uuid) from public, anon;
grant execute on function public.is_president(uuid) to authenticated;

create or replace function public.is_authorized_executive(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.executive_assignments ea
    where ea.workspace_id = ws_id
      and ea.user_id = auth.uid()
      and ea.is_active = true
      and ea.role in ('general_secretary', 'president', 'executive')
  );
$$;

revoke execute on function public.is_authorized_executive(uuid) from public, anon;
grant execute on function public.is_authorized_executive(uuid) to authenticated;

create or replace function public.is_letter_approver(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_general_secretary(ws_id) or public.is_president(ws_id);
$$;

revoke execute on function public.is_letter_approver(uuid) from public, anon;
grant execute on function public.is_letter_approver(uuid) to authenticated;

-- 2. Atomic Reference Number Sequence (e.g. 101-NSUE-26/27)
create table if not exists public.letter_sequences (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  session_code text not null default '26/27',
  last_sequence integer not null default 100,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, session_code)
);

alter table public.letter_sequences enable row level security;

drop policy if exists "Approvers can view letter sequences" on public.letter_sequences;
create policy "Approvers can view letter sequences"
  on public.letter_sequences for select
  to authenticated
  using (public.is_letter_approver(workspace_id));

create or replace function public.next_letter_reference_number(
  ws_id uuid,
  p_session_code text default '26/27'
)
returns table (sequence_number integer, reference_number text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq integer;
  v_clean_session text;
begin
  if not public.is_general_secretary(ws_id) then
    raise exception 'Only the General Secretary can allocate an official letter reference number.';
  end if;

  v_clean_session := coalesce(nullif(trim(p_session_code), ''), '26/27');

  insert into public.letter_sequences (workspace_id, session_code, last_sequence, updated_at)
  values (ws_id, v_clean_session, 101, now())
  on conflict (workspace_id, session_code)
  do update set
    last_sequence = public.letter_sequences.last_sequence + 1,
    updated_at = now()
  returning last_sequence into v_seq;

  return query select v_seq, (v_seq::text || '-NSUE-' || v_clean_session);
end;
$$;

revoke execute on function public.next_letter_reference_number(uuid, text) from public, anon;
grant execute on function public.next_letter_reference_number(uuid, text) to authenticated;

-- 3. Official Letters Table
create table if not exists public.official_letters (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  reference_number text not null unique,
  session_code text not null default '26/27',
  sequence_number integer not null,
  letter_date date not null default current_date,
  recipient_name text not null default '',
  recipient_institution text not null default '',
  recipient_extra text not null default '',
  subject text not null default '',
  body_html text not null default '',
  president_name text not null default 'Com. Musami Umar Musami',
  general_secretary_name text not null default 'Com. Adam Ayinde Sulaiman',
  include_stamp boolean not null default false,
  status text not null default 'draft'
    check (status in ('draft', 'pending_approval', 'approved', 'rejected')),
  is_locked boolean not null default false,
  parent_letter_id uuid references public.official_letters(id) on delete set null,
  version_number integer not null default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_by_name text not null default '',
  submitted_at timestamptz,
  president_approved_by uuid references auth.users(id) on delete set null,
  president_approved_name text,
  president_approved_at timestamptz,
  gs_approved_by uuid references auth.users(id) on delete set null,
  gs_approved_name text,
  gs_approved_at timestamptz,
  rejected_by uuid references auth.users(id) on delete set null,
  rejected_by_name text,
  rejected_at timestamptz,
  rejection_reason text,
  pdf_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_official_letters_ws_status
  on public.official_letters (workspace_id, status, created_at desc);

create index if not exists idx_official_letters_ref
  on public.official_letters (reference_number);

-- 4. Immutability Trigger for Approved Letters
create or replace function public.prevent_locked_letter_mutation()
returns trigger
language plpgsql
as $$
begin
  if TG_OP = 'DELETE' then
    if OLD.is_locked = true or OLD.status = 'approved' then
      raise exception 'Approved official letters are permanently immutable and cannot be deleted.';
    end if;
    return OLD;
  end if;

  if TG_OP = 'UPDATE' then
    if OLD.is_locked = true or OLD.status = 'approved' then
      -- Allow setting pdf_storage_path exactly once when finalizing, and nothing else
      if OLD.pdf_storage_path is null
         and NEW.pdf_storage_path is not null
         and NEW.reference_number = OLD.reference_number
         and NEW.session_code = OLD.session_code
         and NEW.sequence_number = OLD.sequence_number
         and NEW.letter_date = OLD.letter_date
         and NEW.recipient_name = OLD.recipient_name
         and NEW.recipient_institution = OLD.recipient_institution
         and NEW.recipient_extra = OLD.recipient_extra
         and NEW.subject = OLD.subject
         and NEW.body_html = OLD.body_html
         and NEW.president_name = OLD.president_name
         and NEW.general_secretary_name = OLD.general_secretary_name
         and NEW.include_stamp = OLD.include_stamp
         and NEW.status = OLD.status
         and NEW.is_locked = OLD.is_locked
         and NEW.president_approved_at is not distinct from OLD.president_approved_at
         and NEW.gs_approved_at is not distinct from OLD.gs_approved_at
      then
        return NEW;
      end if;

      raise exception 'Approved official letters are permanently read-only and cannot be edited.';
    end if;
    NEW.updated_at := now();
    return NEW;
  end if;

  return NEW;
end;
$$;

drop trigger if exists trg_prevent_locked_letter_mutation on public.official_letters;
create trigger trg_prevent_locked_letter_mutation
  before update or delete on public.official_letters
  for each row execute function public.prevent_locked_letter_mutation();

alter table public.official_letters enable row level security;

drop policy if exists "Authorized executives can view official letters" on public.official_letters;
create policy "Authorized executives can view official letters"
  on public.official_letters for select
  to authenticated
  using (
    public.is_general_secretary(workspace_id)
    or (public.is_president(workspace_id) and status <> 'draft')
    or (public.is_authorized_executive(workspace_id) and status = 'approved')
  );

drop policy if exists "General Secretary can create draft letters" on public.official_letters;
create policy "General Secretary can create draft letters"
  on public.official_letters for insert
  to authenticated
  with check (
    public.is_general_secretary(workspace_id)
    and status = 'draft'
    and is_locked = false
  );

drop policy if exists "Approvers can update unlocked letters" on public.official_letters;
create policy "Approvers can update unlocked letters"
  on public.official_letters for update
  to authenticated
  using (
    public.is_letter_approver(workspace_id)
    and (is_locked = false or pdf_storage_path is null)
  )
  with check (
    public.is_letter_approver(workspace_id)
  );

drop policy if exists "General Secretary can delete unlocked draft letters" on public.official_letters;
create policy "General Secretary can delete unlocked draft letters"
  on public.official_letters for delete
  to authenticated
  using (
    public.is_general_secretary(workspace_id)
    and status = 'draft'
    and is_locked = false
  );

-- 5. Append-Only Audit Trail
create table if not exists public.letter_audit_logs (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.official_letters(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text not null default '',
  actor_role text not null default '',
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_letter_audit_logs_letter
  on public.letter_audit_logs (letter_id, created_at desc);

alter table public.letter_audit_logs enable row level security;

drop policy if exists "Authorized executives can read letter audit logs" on public.letter_audit_logs;
create policy "Authorized executives can read letter audit logs"
  on public.letter_audit_logs for select
  to authenticated
  using (
    public.is_letter_approver(workspace_id)
    or (
      public.is_authorized_executive(workspace_id)
      and exists (
        select 1 from public.official_letters ol
        where ol.id = letter_id and ol.status = 'approved'
      )
    )
  );

drop policy if exists "Authorized executives can append letter audit logs" on public.letter_audit_logs;
create policy "Authorized executives can append letter audit logs"
  on public.letter_audit_logs for insert
  to authenticated
  with check (
    public.is_authorized_executive(workspace_id)
  );

-- 6. Private Storage Bucket for Immutable Archived PDFs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'official-letters',
  'official-letters',
  false,
  15728640,
  array['application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = 15728640,
    allowed_mime_types = array['application/pdf'];

drop policy if exists "Authorized executives can read archived letter PDFs" on storage.objects;
create policy "Authorized executives can read archived letter PDFs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'official-letters'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and public.is_authorized_executive(split_part(name, '/', 1)::uuid)
  );

drop policy if exists "Approvers can archive finalized letter PDFs" on storage.objects;
create policy "Approvers can archive finalized letter PDFs"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'official-letters'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and public.is_letter_approver(split_part(name, '/', 1)::uuid)
  );
