-- Phase 7: General Secretary Executive Provisioning (Email + Password + Office Assignment)

create or replace function public.provision_nsue_executive(
  ws_id uuid,
  p_email text,
  p_password text,
  p_full_name text,
  p_office_name text,
  p_position_title text,
  p_role text default 'executive',
  p_office_page_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller uuid := auth.uid();
  v_email text := lower(trim(coalesce(p_email, '')));
  v_uid uuid;
  v_now timestamptz := now();
  v_ws_role text;
  v_assignment_id uuid;
begin
  if v_caller is null or not public.is_general_secretary(ws_id) then
    raise exception 'Only the General Secretary can add and assign executives.';
  end if;

  if v_email = '' or coalesce(p_password, '') = '' or trim(coalesce(p_full_name, '')) = '' then
    raise exception 'Full name, email, and password are required.';
  end if;

  if length(p_password) < 6 then
    raise exception 'Password must be at least 6 characters.';
  end if;

  select id into v_uid
  from auth.users
  where lower(trim(email)) = v_email
  limit 1;

  if v_uid is null then
    v_uid := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_uid,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')),
      v_now,
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object(
        'full_name', trim(p_full_name),
        'office_name', p_office_name,
        'position_title', p_position_title
      ),
      v_now, v_now, '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id,
      last_sign_in_at, created_at, updated_at
    ) values (
      v_uid,
      v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
      'email',
      v_uid::text,
      v_now, v_now, v_now
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, v_now),
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object(
          'full_name', trim(p_full_name),
          'office_name', p_office_name,
          'position_title', p_position_title
        ),
        updated_at = v_now
    where id = v_uid;
  end if;

  insert into public.executive_assignments (
    workspace_id, user_id, email, full_name, office_name,
    position_title, role, office_page_id, is_active, invited_by, accepted_at
  ) values (
    ws_id, v_uid, v_email, trim(p_full_name), p_office_name,
    p_position_title, coalesce(p_role, 'executive'), p_office_page_id,
    true, v_caller, v_now
  )
  on conflict (workspace_id, email) do update set
    user_id = v_uid,
    full_name = excluded.full_name,
    office_name = excluded.office_name,
    position_title = excluded.position_title,
    role = excluded.role,
    office_page_id = excluded.office_page_id,
    is_active = true,
    accepted_at = coalesce(public.executive_assignments.accepted_at, v_now)
  returning id into v_assignment_id;

  v_ws_role := case when p_role = 'general_secretary' then 'admin' else 'member' end;
  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws_id, v_uid, v_ws_role)
  on conflict (workspace_id, user_id) do update
    set role = case when public.workspace_members.role = 'owner' then 'owner' else excluded.role end;

  insert into public.teamspace_members (teamspace_id, user_id, role)
  select t.id, v_uid, case when p_role = 'general_secretary' then 'owner' else 'member' end
  from public.teamspaces t
  where t.workspace_id = ws_id and t.access_level = 'open'
  on conflict (teamspace_id, user_id) do nothing;

  return jsonb_build_object(
    'user_id', v_uid,
    'assignment_id', v_assignment_id,
    'email', v_email,
    'full_name', trim(p_full_name),
    'office_name', p_office_name,
    'position_title', p_position_title
  );
end;
$$;

revoke execute on function public.provision_nsue_executive(uuid, text, text, text, text, text, text, uuid) from anon;
grant execute on function public.provision_nsue_executive(uuid, text, text, text, text, text, text, uuid) to authenticated;
