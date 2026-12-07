-- Phase 9: Add external_url and media_type to public_posts for /news (What's New)

alter table public.public_posts
  add column if not exists external_url text,
  add column if not exists media_type text not null default 'image'
    check (media_type in ('image', 'illustration', 'youtube'));
