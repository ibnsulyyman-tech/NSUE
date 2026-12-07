-- Phase 5: NSUE Executive Auto-Claim on Login & Role-Based Office/Dashboard/Restricted Page Access

-- 1. Auto-link authenticated executive to executive_assignments, workspace_members, and NSUE HQ teamspace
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

  insert into public.teamspace_members (teamspace_id, user_id, role)
  select t.id, v_uid, case when v_exec.role = 'general_secretary' then 'owner' else 'member' end
  from public.teamspaces t
  where t.workspace_id = v_exec.workspace_id
    and t.access_level = 'open'
  on conflict (teamspace_id, user_id) do nothing;

  return jsonb_build_object(
    'claimed', true,
    'workspace_id', v_exec.workspace_id,
    'role', v_exec.role,
    'office_name', v_exec.office_name,
    'position_title', v_exec.position_title,
    'office_page_id', v_exec.office_page_id
  );
end;
$$;

revoke execute on function public.claim_executive_assignment() from anon;
grant execute on function public.claim_executive_assignment() to authenticated;

-- 2. Helper: check if current user holds a specific NSUE executive position/role in a workspace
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
        (page_title = 'President Dashboard' and (ea.role = 'president' or ea.position_title in ('President', 'Vice President')))
        or (page_title = 'Finance and Budget' and (ea.role = 'president' or ea.position_title in ('President', 'Financial Secretary')))
        or (page_title = 'Student Enquiries and Support' and (ea.role = 'president' or ea.position_title in ('President', 'Women Affairs Secretary')))
      )
  );
$$;

revoke execute on function public.has_nsue_special_page_access(uuid, text, boolean) from anon;
grant execute on function public.has_nsue_special_page_access(uuid, text, boolean) to authenticated;

-- 3. Update can_view_page & can_edit_page to include NSUE role-based special page access
create or replace function public.can_view_page(target_page_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  with recursive lineage as (
    select p.id, p.workspace_id, p.parent_id, p.teamspace_id, p.visibility, p.title, p.created_by, p.deleted_at, 1 as depth, array[p.id] as visited
    from public.pages p
    where p.id = target_page_id
    union all
    select parent.id, parent.workspace_id, parent.parent_id, parent.teamspace_id, parent.visibility, parent.title, parent.created_by, parent.deleted_at, l.depth + 1, l.visited || parent.id
    from public.pages parent
    join lineage l on l.parent_id = parent.id
    where l.depth < 32
      and not (parent.id = any(l.visited))
      and l.visibility <> 'private'
      and parent.deleted_at is null
  )
  select exists (
    select 1 from lineage l
    where
      (l.id = target_page_id and l.created_by = auth.uid())
      or (l.id = target_page_id and public.is_general_secretary(l.workspace_id))
      or (
        l.deleted_at is null
        and (
          l.visibility = 'public_web'
          or public.has_nsue_special_page_access(l.workspace_id, l.title, false)
          or exists (
            select 1 from public.executive_assignments ea
            where ea.workspace_id = l.workspace_id
              and ea.user_id = auth.uid()
              and ea.is_active = true
              and ea.office_page_id = l.id
          )
          or exists (
            select 1 from public.page_permissions perm
            where perm.resource_type = 'page'
              and perm.resource_id = l.id
              and perm.subject_type = 'user'
              and perm.subject_id = auth.uid()
          )
          or (
            l.visibility = 'workspace'
            and public.is_workspace_member(l.workspace_id)
          )
          or (
            l.teamspace_id is not null
            and l.visibility <> 'private'
            and public.is_teamspace_member(l.teamspace_id)
          )
        )
      )
  );
$$;

create or replace function public.can_edit_page(target_page_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  with recursive lineage as (
    select p.id, p.workspace_id, p.parent_id, p.teamspace_id, p.visibility, p.title, p.created_by, p.is_locked, 1 as depth, array[p.id] as visited
    from public.pages p
    where p.id = target_page_id and p.deleted_at is null
    union all
    select parent.id, parent.workspace_id, parent.parent_id, parent.teamspace_id, parent.visibility, parent.title, parent.created_by, parent.is_locked, l.depth + 1, l.visited || parent.id
    from public.pages parent
    join lineage l on l.parent_id = parent.id
    where l.depth < 32
      and not (parent.id = any(l.visited))
      and l.visibility <> 'private'
      and parent.deleted_at is null
  )
  select exists (
    select 1 from lineage l
    where not exists (select 1 from public.pages tp where tp.id = target_page_id and tp.is_locked = true)
      and (
        (l.id = target_page_id and l.created_by = auth.uid())
        or public.is_general_secretary(l.workspace_id)
        or public.has_nsue_special_page_access(l.workspace_id, l.title, true)
        or exists (
          select 1 from public.executive_assignments ea
          where ea.workspace_id = l.workspace_id
            and ea.user_id = auth.uid()
            and ea.is_active = true
            and ea.office_page_id = l.id
        )
        or exists (
          select 1 from public.page_permissions perm
          where perm.resource_type = 'page'
            and perm.resource_id = l.id
            and perm.subject_type = 'user'
            and perm.subject_id = auth.uid()
            and perm.role in ('full_access', 'can_edit')
        )
        or (
          l.visibility = 'workspace'
          and exists (
            select 1 from public.workspace_members wm
            where wm.workspace_id = l.workspace_id
              and wm.user_id = auth.uid()
              and wm.role in ('owner', 'admin', 'member')
          )
        )
        or (
          l.teamspace_id is not null
          and l.visibility <> 'private'
          and public.is_teamspace_member(l.teamspace_id)
        )
      )
  );
$$;
