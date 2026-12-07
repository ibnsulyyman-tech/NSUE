# Storage Architecture (Phase 4)

Private Supabase Storage architecture (`0004_phase4_databases_views_and_storage.sql`) backing Notion `file` properties (`Supporting Receipt`, `Supporting Documents`, `Attachments`, `Related Documents`, `Media Attachments`) and block media (`image`, `video`, `audio`, `file`).

---

## 1. Bucket & Metadata Design

- **Bucket:** `nsue-attachments` (`public: false`, `file_size_limit: 52428800` / 50 MB).
- **Metadata Table (`public.files`):**
  - Links every uploaded object (`storage_bucket`, `storage_path`) to `workspace_id`, optional `page_id`, optional `record_id` + `property_id`, `uploaded_by`, `filename`, `mime_type`, `size_bytes`, `checksum`, and `deleted_at`.
  - Storage path convention: `{workspace_id}/{page_id_or_shared}/{file_uuid}-{sanitized_filename}`.

---

## 2. Security & Signed URL Flow

1. **Upload:** Client requests an authorized upload path via server route (`/api/files` when wired to live Supabase), which verifies `can_edit_page(page_id)` and inserts the `public.files` metadata row before returning a short-lived signed upload URL.
2. **Read / Download:** `storage.objects` RLS policy verifies `bucket_id = 'nsue-attachments'` AND an active `public.files` row where `can_view_page(f.page_id)` is `true`. Downloads use short-lived (60s) signed URLs.
3. **XSS Protection:** User-uploaded SVGs/HTML files are served with `Content-Disposition: attachment` and never rendered inline inside the app origin.
