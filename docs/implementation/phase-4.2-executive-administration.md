# Phase 4.2 — Supabase MCP Verification, Simplified NSUE Executive Administration & Notion Fidelity Plan

**Date:** 2026-12-03  
**Target Supabase Project:** `mtqzvjshhtrsbcdxzebc` (`https://mtqzvjshhtrsbcdxzebc.supabase.co`, `eu-central-1`, PostgreSQL `17.12.0.002`, `ACTIVE_HEALTHY`)  
**Status:** Live schema verified; **awaiting user approval before implementing Phase 5 / executive administration changes.**

---

## 1. Supabase MCP Connection Status & Live Database Verification

- **Connected MCP Server:** `supabase_mcp` (authenticated and targeting project `mtqzvjshhtrsbcdxzebc`).  
  *(Note: `supabase` and `supabase-nsue_supabase-nsue` MCP entries remain unauthenticated without `SUPABASE_ACCESS_TOKEN`, so `supabase_mcp` is the active connection.)*
- **Live Tables Verified (`supabase_mcp:list_tables` & `pg_tables`):** All **17 `public.*` tables** exist with **`rowsecurity = true`**:
  `workspaces`, `workspace_members`, `pages`, `page_favorites`, `page_visits`, `teamspaces`, `teamspace_members`, `page_permissions`, `blocks`, `block_versions`, `databases`, `database_properties`, `database_views`, `database_records`, `property_values`, `database_relations`, `files`.
- **Storage Bucket Verified:** `nsue-attachments` exists in `storage.buckets` (`public: false`, `file_size_limit: 52428800`).
- **Policies, Functions & Triggers Verified:** **39** RLS policies (`37` in `public`, `2` in `storage.objects`), **9** SQL functions (`can_view_page`, `can_edit_page`, `can_view_database`, `can_edit_database`, `is_workspace_member`, `is_workspace_admin`, `has_page_full_access`, `assign_database_record_auto_id`, `set_updated_at`), and **10** triggers exist.
- **Note on `list_migrations`:** `list_migrations` returned `[]` because the combined SQL script was executed directly in the Supabase Dashboard SQL Editor rather than via `supabase db push` / `apply_migration`. All DDL objects are live.

### Live Anon/Unauthenticated PostgREST Test (`@supabase/supabase-js`)
Running `select('id').limit(1)` with the `.env` publishable key:
- `workspaces`, `pages`, `blocks`, `databases`, `page_permissions` → **`401 permission denied`** (anonymous access blocked cleanly).
- **`teamspaces`** → **`500 infinite recursion detected in policy for relation "teamspaces"`**  
  **Root Cause:** In `0002_phase4_teamspaces_and_permissions.sql`, `teamspaces` `SELECT` policy queries `teamspace_members`, while `teamspace_members` `SELECT` policy queries `teamspaces`. **Fix required in next migration (`0005`):** introduce `SECURITY DEFINER` helper `public.is_teamspace_member(ts_id uuid)`.

---

## 2. Existing Permission Architecture vs. Simplified NSUE Access Model

### Existing Phase 4 Architecture (`0002`)
`0002` models generic enterprise Notion ACLs (`page_permissions` with `resource_type`, `subject_type`, `role` + `SharePageModal` with `Share`/`Publish` tabs and general access dropdowns). While its underlying PostgreSQL `can_view_page()` / `can_edit_page()` RLS enforcement is sound, exposing arbitrary per-page sharing matrices is unnecessarily complex for NSUE's executive structure.

### Proposed Simplified NSUE Access Model
Keep PostgreSQL RLS enforcement at the database layer, while simplifying the **administration model** to match how NSUE actually operates:

| Role | Access Scope | Admin Authority |
| --- | --- | --- |
| **General Secretary** | Full access to `NSUE HQ`, all **9 Executive Office Pages**, both Oversight Dashboards, `Finance and Budget`, `Student Enquiries and Support`, and all **13 databases**. | **Main Workspace Administrator:** Add/invite executives by email, assign/change office & dedicated page, disable or remove executive access, manage workspace structure. |
| **President** | Full access to `Office of the Presidency`, `President Dashboard`, `NSUE HQ` shared resources, and `Finance and Budget` (per NSUE policy). | Oversight role (no general membership administration unless explicitly granted). |
| **Vice President** | Access to `Office of the Presidency` + `NSUE HQ` shared resources. | Standard executive access. |
| **Other Executives** *(Ed Sec 1 & 2, PRO 1, FinSec, Int'l Affairs, Women Affairs, Social, Sports)* | Access to their **assigned dedicated Office Page** + `NSUE HQ` shared resources (`Teamspace Home`, `NSUE — Digital Administration Headquarters`, `Operational Templates`, etc.). FinSec also accesses `Finance and Budget`; authorized welfare/exec roles access `Student Enquiries and Support`. | No membership administration; **cannot** access other private Executive Office pages even by URL or direct PostgREST query. |

---

## 3. General Secretary Administration & Executive Invitation Workflow

1. General Secretary opens **Settings & members → People** (modeled 1:1 on Notion's `Settings & members` modal).
2. Clicks **Add Executive** (`Invite`).
3. Enters **Full Name** and **Official Email**, and selects **Office / Position** from the 9-office NSUE structure:
   - `President` / `Vice President` → `Office of the Presidency`
   - `General Secretary` → `Office of the General Secretary`
   - `Education Secretary 1` / `Education Secretary 2` → `Office of the Education Secretary`
   - `PRO 1` → `Office of the Public Relations Officer (PRO)`
   - `Financial Secretary` → `Office of the Financial Secretary` (+ `Finance and Budget`)
   - `International Affairs Secretary` → `Office of the International Affairs Secretary`
   - `Women Affairs Secretary` → `Office of the Women Affairs Secretary`
   - `Social Secretary` → `Office of the Social Secretary`
   - `Sports Secretary` → `Office of the Sports Secretary`
4. Server-side API route (`/api/admin/executives`) creates an `executive_invitations` record + triggers Supabase Auth invite (using server-only credentials, **never** in browser code) and binds `page_permissions` for the assigned office page + `teamspace_members` for `NSUE HQ`.
5. When the executive accepts the email invite and authenticates, their `user_id` is linked automatically and RLS grants immediate access to `NSUE HQ` + their assigned office page, while blocking other offices.
6. The General Secretary can **reassign an executive's office** or **disable/remove access** from the same **People** table (revoking `workspace_members`, `teamspace_members`, and `page_permissions` atomically).

---

## 4. Required Database & Application Changes (Pending Approval)

1. **Additive Migration `0005_phase4_2_nsue_executive_admin.sql` (Non-Destructive):**
   - Fix `teamspaces` / `teamspace_members` infinite RLS recursion via `SECURITY DEFINER` helper `public.is_teamspace_member(ts_id uuid)`.
   - Add `public.executive_assignments` (`workspace_id`, `user_id`, `email`, `full_name`, `office_name`, `position_title`, `office_page_id`, `is_active`, `invited_by`, `accepted_at`) and `public.executive_invitations` (token hash + expiry, or Supabase Auth invite binding) with strict RLS (`is_workspace_admin(workspace_id)` for management).
   - Ensure `is_workspace_admin` / General Secretary role grants full access inside `can_view_page()` and `can_edit_page()` across all office pages.
2. **Application Layer:**
   - Replace generic `SharePageModal` complexity with Notion-faithful `Settings & members → People` (`Add Executive`, office assignment, revoke/disable) for the General Secretary, keeping page-level `Share` clean and minimal.
   - Add server-side `/api/admin/executives` route using server-only Supabase Auth admin client (requiring `SUPABASE_SERVICE_ROLE_KEY` in `.env` server-only, never `NEXT_PUBLIC_*`).
3. **Phase 5 (After Approval):**
   - Seed the exact `NSUE` workspace from `docs/nsue-migration/` (`NSUE HQ`, 9 offices, 2 dashboards, 2 restricted pages, 13 databases, 200 properties, 83 views, 11 Executive Directory profiles, 3 operational templates) and verify 100% Notion UI parity.

---

## 5. Notion Reference Screenshots Inspected (`docs/visual-evidence/`)

- [notion-live-welcome.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-welcome.png) — Sidebar (`270px`, `#f9f8f7`), Topbar (`44px`), Page Editor (`720px`, `40px` H1).
- [notion-live-share-modal.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-share-modal.png) — Page `Share` modal.
- [notion-live-todolist-db.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-todolist-db.png) — Inline database tabs & `#2383e2` `New` button.
- [notion-live-workspace-menu.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-workspace-menu.png) — Workspace switcher popover (`Settings`, `Invite members`, workspace list).
- [notion-live-settings-people.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-settings-people.png) & [notion-live-settings-members.png](file:///c:/Users/kamar/NSUE/docs/visual-evidence/notion-live-settings-members.png) — `Settings & members → People` modal (`Guests` / `Members` tabs, `Add members`, `Copy link`, member table).

---

## 6. Tests Performed & Remaining Limitations

- **Verified Live:** `supabase_mcp` connection to `mtqzvjshhtrsbcdxzebc`, all 17 `public` tables (`rowsecurity = true`), 39 RLS policies, 9 functions, 10 triggers, `nsue-attachments` bucket, and anon PostgREST `401` denial on `workspaces`/`pages`/`blocks`/`databases`/`page_permissions`.
- **Bug Found Live:** `teamspaces` anon query returned `500 infinite recursion detected in policy for relation "teamspaces"` (addressed in planned `0005`).
- **Remaining Limitations:**
  - Server-side `supabase.auth.admin.inviteUserByEmail()` will require a server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env` (never exposed to browser code) — or Magic Link / OTP sign-in if service-role key is not yet added.
  - Multi-user end-to-end CRUD & RLS isolation tests will run once `0005` is approved and test executive accounts are created.
