-- Phase 6: Leadership Oversight (President, VP, GenSec), Sidebar Office Directory,
-- Per-Office Filtered Views, and HQ Financial Transparency Summary

-- 1. Leadership oversight helper (President, Vice President, General Secretary, or Workspace Admin)
create or replace function public.is_oversight_executive(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (
    public.is_workspace_admin(ws_id)
    or exists (
      select 1 from public.executive_assignments ea
      where ea.workspace_id = ws_id
        and ea.user_id = auth.uid()
        and ea.is_active = true
        and (
          ea.role in ('general_secretary', 'president')
          or ea.position_title in ('President', 'Vice President', 'General Secretary')
        )
    )
  );
$$;

revoke execute on function public.is_oversight_executive(uuid) from anon;
grant execute on function public.is_oversight_executive(uuid) to authenticated;

-- 2. Update special page access so President & Vice President share identical access
create or replace function public.has_nsue_special_page_access(ws_id uuid, page_title text, for_edit boolean default false)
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
      and (
        -- President, Vice President, and General Secretary can oversee all 9 Executive Offices
        (
          page_title like 'Office of the %'
          and (
            ea.role in ('general_secretary', 'president')
            or ea.position_title in ('President', 'Vice President', 'General Secretary')
          )
        )
        or (
          page_title = 'President Dashboard'
          and (
            ea.role in ('general_secretary', 'president')
            or ea.position_title in ('President', 'Vice President', 'General Secretary')
          )
        )
        or (
          page_title = 'Finance and Budget'
          and (
            ea.role in ('general_secretary', 'president')
            or ea.position_title in ('President', 'Vice President', 'General Secretary', 'Financial Secretary')
          )
        )
        or (
          page_title = 'Student Enquiries and Support'
          and (
            ea.role in ('general_secretary', 'president')
            or ea.position_title in ('President', 'Vice President', 'General Secretary', 'Women Affairs Secretary')
          )
        )
      )
  );
$$;

revoke execute on function public.has_nsue_special_page_access(uuid, text, boolean) from anon;
grant execute on function public.has_nsue_special_page_access(uuid, text, boolean) to authenticated;

-- 3. Office directory RPC for sidebar (shows all 9 offices + whether current user can open each)
create or replace function public.list_nsue_office_directory(ws_id uuid)
returns table (
  id uuid,
  title text,
  icon text,
  section text,
  "position" text,
  has_access boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.title,
    p.icon,
    p.section,
    p.position,
    public.can_view_page(p.id) as has_access
  from public.pages p
  where p.workspace_id = ws_id
    and p.deleted_at is null
    and p.is_archived = false
    and p.parent_id is null
    and p.title like 'Office of the %'
  order by p.position asc, p.title asc;
$$;

revoke execute on function public.list_nsue_office_directory(uuid) from anon;
grant execute on function public.list_nsue_office_directory(uuid) to authenticated;

-- 4. Aggregated Financial Transparency by Category/Portfolio for NSUE HQ (no raw receipts/ledgers)
create or replace function public.get_nsue_finance_transparency_summary(ws_id uuid)
returns table (
  category text,
  total_income double precision,
  total_spent double precision,
  transaction_count bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with fin_db as (
    select id from public.databases
    where workspace_id = ws_id
      and title = 'Finance and Budget Records'
      and deleted_at is null
    limit 1
  ),
  props as (
    select dp.id, dp.name
    from public.database_properties dp
    join fin_db on dp.database_id = fin_db.id
    where dp.name in ('Category', 'Income / Expenditure', 'Amount')
  ),
  rec_agg as (
    select
      dr.id as record_id,
      coalesce(max(case when p.name = 'Category' then pv.value_text end), 'General') as category,
      max(case when p.name = 'Income / Expenditure' then pv.value_text end) as tx_type,
      coalesce(max(case when p.name = 'Amount' then pv.value_number end), 0) as amount
    from public.database_records dr
    join fin_db on dr.database_id = fin_db.id
    left join public.property_values pv on pv.record_id = dr.id
    left join props p on p.id = pv.property_id
    where dr.deleted_at is null
      and public.is_workspace_member(ws_id)
    group by dr.id
  )
  select
    ra.category,
    coalesce(sum(case when ra.tx_type = 'Income' then ra.amount else 0 end), 0) as total_income,
    coalesce(sum(case when ra.tx_type = 'Expenditure' then ra.amount else 0 end), 0) as total_spent,
    count(*) as transaction_count
  from rec_agg ra
  group by ra.category
  order by ra.category asc;
$$;

revoke execute on function public.get_nsue_finance_transparency_summary(uuid) from anon;
grant execute on function public.get_nsue_finance_transparency_summary(uuid) to authenticated;
