-- Update seeded mock union phone number (+2012345678) to the official NSUE Secretariat number (+201206958100)
update public.public_navigation_settings
set contact_info = jsonb_set(
  coalesce(contact_info, '{}'::jsonb),
  '{phone}',
  '"+201206958100"'::jsonb,
  true
)
where coalesce(contact_info->>'phone', '') in ('', '+2012345678');
