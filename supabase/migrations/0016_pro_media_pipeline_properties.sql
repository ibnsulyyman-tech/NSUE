-- Phase 2 Office Review (PRO): Extend Media, Announcements and Communications
-- with Production Stage, Executive Tagging, Female-Event Privacy Verification, and TikTok/YouTube platforms.
-- Purely additive and idempotent.

do $$
declare
  db_rec record;
begin
  for db_rec in
    select id, workspace_id
    from public.databases
    where title = 'Media, Announcements and Communications'
      and deleted_at is null
  loop
    -- Update Platform options to include TikTok and YouTube
    update public.database_properties
    set config = jsonb_set(
      coalesce(config, '{}'::jsonb),
      '{options}',
      '[
        {"name":"Website"},
        {"name":"Instagram"},
        {"name":"TikTok"},
        {"name":"YouTube"},
        {"name":"LinkedIn"},
        {"name":"X (Twitter)"},
        {"name":"Facebook"},
        {"name":"WhatsApp Channels"},
        {"name":"Telegram"},
        {"name":"Email Newsletter"}
      ]'::jsonb
    )
    where database_id = db_rec.id
      and name = 'Platform'
      and deleted_at is null;

    -- Add Production Stage property
    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Production Stage' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position, config)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Production Stage',
        'production-stage',
        'select',
        'z1',
        '{"options":[{"name":"Idea"},{"name":"Filming"},{"name":"Editing"},{"name":"Ready"},{"name":"Posted"}]}'::jsonb
      );
    end if;

    -- Add Executives Tagged checkbox
    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Executives Tagged' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Executives Tagged',
        'executives-tagged',
        'checkbox',
        'z2'
      );
    end if;

    -- Add Female-Event Privacy Verified checkbox
    if not exists (
      select 1 from public.database_properties
      where database_id = db_rec.id and name = 'Female-Event Privacy Verified' and deleted_at is null
    ) then
      insert into public.database_properties (database_id, workspace_id, name, slug, type, position)
      values (
        db_rec.id,
        db_rec.workspace_id,
        'Female-Event Privacy Verified',
        'female-event-privacy-verified',
        'checkbox',
        'z3'
      );
    end if;
  end loop;
end $$;
