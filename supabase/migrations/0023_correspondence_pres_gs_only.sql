-- Migration 0023: Restrict Official Correspondence to President & General Secretary only,
-- and allow both President and General Secretary to allocate ref numbers and create drafts.

-- 1. Allow both General Secretary and President to allocate reference numbers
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
  if not public.is_letter_approver(ws_id) then
    raise exception 'Only the President or General Secretary can allocate an official letter reference number.';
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

-- 2. Restrict official_letters strictly to President & General Secretary
drop policy if exists "Authorized executives can view official letters" on public.official_letters;
create policy "Authorized executives can view official letters"
  on public.official_letters for select
  to authenticated
  using (
    public.is_general_secretary(workspace_id)
    or public.is_president(workspace_id)
  );

drop policy if exists "General Secretary can create draft letters" on public.official_letters;
create policy "General Secretary or President can create draft letters"
  on public.official_letters for insert
  to authenticated
  with check (
    public.is_letter_approver(workspace_id)
    and status = 'draft'
    and is_locked = false
  );

drop policy if exists "General Secretary can delete unlocked draft letters" on public.official_letters;
create policy "Creator approvers can delete unlocked draft letters"
  on public.official_letters for delete
  to authenticated
  using (
    public.is_letter_approver(workspace_id)
    and status = 'draft'
    and is_locked = false
  );

-- 3. Restrict letter_audit_logs strictly to President & General Secretary
drop policy if exists "Authorized executives can read letter audit logs" on public.letter_audit_logs;
create policy "Approvers can read letter audit logs"
  on public.letter_audit_logs for select
  to authenticated
  using (
    public.is_letter_approver(workspace_id)
  );

drop policy if exists "Authorized executives can append letter audit logs" on public.letter_audit_logs;
create policy "Approvers can append letter audit logs"
  on public.letter_audit_logs for insert
  to authenticated
  with check (
    public.is_letter_approver(workspace_id)
  );

-- 4. Restrict official-letters storage bucket strictly to President & General Secretary
drop policy if exists "Authorized executives can read archived letter PDFs" on storage.objects;
create policy "Approvers can read archived letter PDFs"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'official-letters'
    and split_part(name, '/', 1) ~* '^[0-9a-f-]{36}$'
    and public.is_letter_approver(split_part(name, '/', 1)::uuid)
  );
