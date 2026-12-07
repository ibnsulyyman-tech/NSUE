# Permission & RLS Architecture (Phase 4)

PostgreSQL Row-Level Security (RLS) architecture (`0002_phase4_teamspaces_and_permissions.sql`, `0003`, `0004`) enforcing multi-tenant isolation, `NSUE HQ` teamspace access, 9-office isolation, and restricted Finance/Student Enquiries access at the database layer.

---

## 1. Access Hierarchy

1. **Workspace Membership (`workspace_members`)**:
   - `owner`, `admin`, `member`, `guest`. Every query is scoped to `workspace_id` where the caller has an active membership row.
2. **Teamspaces (`teamspaces` + `teamspace_members`)**:
   - `access_level`: `open` (visible to all workspace members), `closed` (visible only to `teamspace_members`), `private` (invite-only).
   - `NSUE HQ` maps to an `open` or `closed` teamspace whose `Teamspace Home` -> `NSUE — Digital Administration Headquarters` pages carry `teamspace_id`.
3. **Granular Resource ACLs (`page_permissions`)**:
   - Supports `resource_type` in `page | database | database_view` and `subject_type` in `user | teamspace | workspace | public`.
   - Roles match Notion's exact Share modal levels: `full_access`, `can_edit`, `can_comment`, `can_view`.

---

## 2. Recursive Inheritance & Private Isolation Break

`public.can_view_page(target_page_id)` and `public.can_edit_page(target_page_id)` evaluate a `WITH RECURSIVE` CTE (`depth < 32` + cycle guard `visited`) up the `parent_id` chain:
- If `visibility = 'private'`, **inheritance stops** — only `created_by` or an explicit `page_permissions` row on that page grants access.
- This directly enforces NSUE's **Top-Level Isolation Pattern**:
  - Each of the **9 Executive Office Pages** sits at root (`parent_id = NULL`, `visibility = 'shared_explicit'` or `'private'`) with `page_permissions` granted only to that office's executive(s).
  - **`Finance and Budget`** (`Financial Secretary` + `President` -> `full_access`/`can_edit`; `General Secretary` -> `can_view`; all others -> denied).
  - **`Student Enquiries and Support`** (restricted welfare access, plus row-level `page_id` permissions for confidential cases).
  - **Linked Database Views** on an Office Page only return `database_records` where `can_view_database(database_id)` or `can_view_page(record.page_id)` evaluates to `true`.

---

## 3. Verification Checklist

- [x] RLS enabled on all 12+ tables (`workspaces`, `workspace_members`, `teamspaces`, `teamspace_members`, `pages`, `page_permissions`, `page_favorites`, `page_visits`, `blocks`, `block_versions`, `databases`, `database_properties`, `database_views`, `database_records`, `property_values`, `database_relations`, `files`).
- [x] Zero service-role keys exposed in client bundles (`src/lib/supabase/client.ts` uses anon key only).
- [ ] Live Supabase policy execution check pending user's Supabase project credentials / `SUPABASE_ACCESS_TOKEN`.
