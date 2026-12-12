-- Phase 4 Office Review (International Affairs): Extend Institutional Relations and Contacts
-- with Outreach Track and Outreach Stage for Embassy/Al-Azhar visitations, residency proposals,
-- and July Pan-African AI for Education Conference outreach. Purely additive and idempotent.

do $$
declare
  db_rec record;
begin
  for db_rec in
    select id, workspace_id
    from public.databases
    where title = 'Institutional Relations and Contacts'
      and deleted_at is null
  loop
    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Outreach Track' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position, config)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Outreach Track',
        'outreach-track',
        'select',
        'z1',
        '{"options":[{"name":"General Partner"},{"name":"Embassy & Consular Visitation"},{"name":"Al-Azhar Visitation"},{"name":"Residency Queue Proposal"},{"name":"July AI Conference Outreach"}]}'::jsonb
      );
    end if;

    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Outreach Stage' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position, config)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Outreach Stage',
        'outreach-stage',
        'select',
        'z2',
        '{"options":[{"name":"Identified"},{"name":"Initial Letter Sent"},{"name":"Follow-up Scheduled"},{"name":"Meeting Confirmed"},{"name":"Active Partnership / Confirmed"},{"name":"Completed"}]}'::jsonb
      );
    end if;
  end loop;
end $$;
