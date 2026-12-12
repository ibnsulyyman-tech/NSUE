-- Phase 3 Office Review (Education & Shared Projects): Add Funding Status gate property
-- to Projects, Programmes and Events. Purely additive and idempotent.

do $$
declare
  db_rec record;
begin
  for db_rec in
    select id, workspace_id
    from public.databases
    where title = 'Projects, Programmes and Events'
      and deleted_at is null
  loop
    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Funding Status' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position, config)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Funding Status',
        'funding-status',
        'select',
        'z1',
        '{"options":[{"name":"Confirmed Sponsorship"},{"name":"Self-Funded"},{"name":"Unfunded — Needs Sponsor"}]}'::jsonb
      );
    end if;
  end loop;
end $$;
