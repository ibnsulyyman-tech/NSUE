-- Fix Phase B public directory & freelance RLS so anon SELECT policy does not call authenticated-only helper functions

drop policy if exists "Public can read active approved business listings" on public.business_directory_listings;
create policy "Anon can read active approved business listings"
  on public.business_directory_listings for select
  to anon
  using (is_approved = true and subscription_status = 'Active (100 EGP/mo)');

create policy "Authenticated can read approved or moderated business listings"
  on public.business_directory_listings for select
  to authenticated
  using (
    (is_approved = true and subscription_status = 'Active (100 EGP/mo)')
    or public.can_manage_directory_and_freelance(workspace_id)
  );

drop policy if exists "Public can read approved freelance profiles" on public.freelance_profiles;
create policy "Anon can read approved freelance profiles"
  on public.freelance_profiles for select
  to anon
  using (is_approved = true and status = 'Approved');

create policy "Authenticated can read approved or moderated freelance profiles"
  on public.freelance_profiles for select
  to authenticated
  using (
    (is_approved = true and status = 'Approved')
    or public.can_manage_directory_and_freelance(workspace_id)
  );
