-- Allow INSERT ... RETURNING on public.pages and public.database_records by checking created_by = auth.uid() directly in the outer RLS expression
drop policy if exists "Authorized users can view pages" on public.pages;
create policy "Authorized users can view pages"
  on public.pages for select
  using (created_by = auth.uid() or public.can_view_page(id));

drop policy if exists "Authorized users can view database records" on public.database_records;
create policy "Authorized users can view database records"
  on public.database_records for select
  using (created_by = auth.uid() or public.can_view_database(database_id) or public.can_view_page(page_id));
