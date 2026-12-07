-- Split public_posts SELECT policy so anon never invokes SECURITY DEFINER can_publish_public_website(uuid)
drop policy if exists "Anyone can read published public posts" on public.public_posts;
drop policy if exists "Anon can read published public posts" on public.public_posts;
drop policy if exists "Authenticated can read public posts" on public.public_posts;

create policy "Anon can read published public posts"
  on public.public_posts for select
  to anon
  using (
    is_published = true
    and is_archived = false
    and (scheduled_for is null or scheduled_for <= now())
  );

create policy "Authenticated can read public posts"
  on public.public_posts for select
  to authenticated
  using (
    (
      is_published = true
      and is_archived = false
      and (scheduled_for is null or scheduled_for <= now())
    )
    or public.can_publish_public_website(workspace_id)
  );

drop policy if exists "PRO and leadership can manage public posts" on public.public_posts;
create policy "PRO and leadership can manage public posts"
  on public.public_posts for all
  to authenticated
  using (public.can_publish_public_website(workspace_id))
  with check (public.can_publish_public_website(workspace_id));
