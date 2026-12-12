-- Phase 7 Office Review (Sports): Add Sports Tryouts & Squad Roster + Match Fixtures & Results
-- Purely additive and idempotent.

create or replace function public.can_manage_sports(ws_id uuid)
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
          ea.position_title ilike '%Sports%'
          or ea.office_name ilike '%Sports%'
          or 'Sports Scouting and Tournament Committee' = any(ea.committees)
        )
    )
  );
$$;

revoke execute on function public.can_manage_sports(uuid) from public, anon;
grant execute on function public.can_manage_sports(uuid) to authenticated;

create table if not exists public.sports_tryouts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  university text not null,
  sport text not null default 'Football',
  position_or_event text,
  experience_note text,
  squad_name text,
  status text not null default 'Applied'
    check (status in ('Applied', 'Tryout Invited', 'Selected', 'Reserve', 'Declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sports_matches (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  tournament_name text not null,
  sport text not null default 'Football',
  match_date timestamptz,
  venue text,
  team_a text not null,
  team_b text not null,
  score_a integer not null default 0 check (score_a >= 0),
  score_b integer not null default 0 check (score_b >= 0),
  status text not null default 'Scheduled'
    check (status in ('Scheduled', 'Live', 'Completed', 'Postponed')),
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sports_tryouts enable row level security;
alter table public.sports_matches enable row level security;

drop policy if exists "Anyone can register for sports tryouts" on public.sports_tryouts;
create policy "Anyone can register for sports tryouts"
  on public.sports_tryouts for insert
  with check (length(trim(full_name)) > 1 and length(trim(email)) > 3);

drop policy if exists "Sports Secretary and oversight can manage tryouts" on public.sports_tryouts;
create policy "Sports Secretary and oversight can manage tryouts"
  on public.sports_tryouts for select
  using (public.can_manage_sports(workspace_id));

drop policy if exists "Sports Secretary and oversight can update tryouts" on public.sports_tryouts;
create policy "Sports Secretary and oversight can update tryouts"
  on public.sports_tryouts for update
  using (public.can_manage_sports(workspace_id))
  with check (public.can_manage_sports(workspace_id));

drop policy if exists "Sports Secretary and oversight can delete tryouts" on public.sports_tryouts;
create policy "Sports Secretary and oversight can delete tryouts"
  on public.sports_tryouts for delete
  using (public.can_manage_sports(workspace_id));

drop policy if exists "Workspace members can view sports matches" on public.sports_matches;
create policy "Workspace members can view sports matches"
  on public.sports_matches for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Sports Secretary and oversight can manage matches" on public.sports_matches;
create policy "Sports Secretary and oversight can manage matches"
  on public.sports_matches for all
  using (public.can_manage_sports(workspace_id))
  with check (public.can_manage_sports(workspace_id));

drop trigger if exists trg_sports_tryouts_updated_at on public.sports_tryouts;
create trigger trg_sports_tryouts_updated_at
  before update on public.sports_tryouts
  for each row execute function public.set_updated_at();

drop trigger if exists trg_sports_matches_updated_at on public.sports_matches;
create trigger trg_sports_matches_updated_at
  before update on public.sports_matches
  for each row execute function public.set_updated_at();

grant insert on public.sports_tryouts to anon, authenticated;
grant select, update, delete on public.sports_tryouts to authenticated;
grant select, insert, update, delete on public.sports_matches to authenticated;
