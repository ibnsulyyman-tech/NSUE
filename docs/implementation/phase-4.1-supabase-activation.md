# Phase 4.1 — Supabase Activation, Live Verification & Notion Fidelity Gate

**Date:** 2026-12-02  
**Target Supabase Project:** `mtqzvjshhtrsbcdxzebc` (`https://mtqzvjshhtrsbcdxzebc.supabase.co`, `eu-central-1`, PostgreSQL `17.12.0.002`, `ACTIVE_HEALTHY`)

---

## 1. Migration Execution Status

| Migration File | Status on Live Project (`mtqzvjshhtrsbcdxzebc`) | Notes |
| --- | --- | --- |
| `0001_phase3_workspaces_and_pages.sql` | **Not Applied (Pending User Execution)** | Ready; `list_tables` (`public`) = `[]`, `list_migrations` = `[]`. |
| `0002_phase4_teamspaces_and_permissions.sql` | **Not Applied (Pending User Execution)** | Hardened & reordered in Phase 4.1 (details in §2). |
| `0003_phase4_blocks_engine.sql` | **Not Applied (Pending User Execution)** | Ready; depends on `0001` + `0002`. |
| `0004_phase4_databases_views_and_storage.sql` | **Not Applied (Pending User Execution)** | Hardened in Phase 4.1 (`security definer` trigger + qualified `storage.objects.name`). |

**Combined Ordered Script for One-Shot Application:**  
`supabase/migrations/combined_0001_to_0004_dashboard_apply.sql`

### Why Direct MCP Execution Was Blocked
- `supabase` and `supabase-nsue_supabase-nsue` MCP servers return `Unauthorized` (missing `SUPABASE_ACCESS_TOKEN`).
- `supabase_mcp` is authenticated and executes read-only SQL (`SELECT version()`, `list_tables`, `list_migrations`), **but** `apply_migration` and mutating `execute_sql` trigger an MCP confirmation prompt that this client environment auto-cancels after `0.2s`:
  `{"status":"cancelled","message":"The client cancelled this confirmation 0.2 s after it was sent. Nothing was run."}`
- No local `supabase` CLI or database password / `SUPABASE_DB_URL` is configured.

---

## 2. Corrections Made to Existing Migrations (Phase 4.1 Audit)

1. **Fixed `0001` policy drops in `0002`:** `0001` created `"Users can view accessible pages"` and `"Creators or shared workspace members can update pages"`. Updated `0002` to drop those exact names so `can_view_page()` / `can_edit_page()` cannot be bypassed.
2. **Eliminated ambiguous column scoping & RLS recursion in `0002`:**
   - Added `SECURITY DEFINER` helpers `public.is_workspace_admin(ws_id)` and `public.has_page_full_access(target_page_id)` **before** `can_view_page()` (preventing forward-reference errors during `CREATE FUNCTION`).
   - Replaced `0001`'s ambiguous `"Owners and admins can update workspaces"` (`where workspace_id = id`) and `"Creators or workspace admins can delete pages"` (`m.workspace_id = workspace_id`) with `public.is_workspace_admin(...)`.
   - Qualified `tm.teamspace_id = teamspaces.id` in the `teamspaces` `SELECT` policy.
   - Allowed workspace creators to insert their initial `owner` row in `workspace_members`.
3. **Preserved Trash visibility in `0002`:** Updated `can_view_page()` so creators and workspace admins can still `SELECT` their soft-deleted (`deleted_at IS NOT NULL`) pages for Trash listing and restoration.
4. **Fixed `0004` trigger & storage policy:** Marked `assign_database_record_auto_id()` as `SECURITY DEFINER` so authorized record editors can allocate `auto_id`, and qualified `f.storage_path = storage.objects.name`.

---

## 3. Live Database, RLS & Storage Verification Status

- **Live DB State Check (`supabase_mcp`):** Confirmed zero partial tables in `public`, zero buckets in `storage.buckets`, and PostgreSQL `17.12` active.
- **Client Secret Scan (`src/`):** `0` occurrences of `SERVICE_ROLE`, `service_role`, or `sb_secret` in client/app code. `.env` holds only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Workspace/Page/Block/DB/RLS/Storage Live Tests:** **Blocked until `0001`–`0004` are applied** (currently `/rest/v1/workspaces` returns `404`).

---

## 4. How to Apply Migrations via Supabase Dashboard SQL Editor

1. Open the Supabase Dashboard for project **`mtqzvjshhtrsbcdxzebc`** (`https://supabase.com/dashboard/project/mtqzvjshhtrsbcdxzebc/sql/new`).
2. Copy the contents of **`supabase/migrations/combined_0001_to_0004_dashboard_apply.sql`** (or run `0001` → `0002` → `0003` → `0004` in exact numerical order).
3. Click **Run** and confirm `Success. No rows returned`.
4. Reply **"migrations applied"** so I can immediately verify all tables, RLS policies, Storage bucket, live CRUD, and multi-user isolation tests against `mtqzvjshhtrsbcdxzebc` before Phase 5.

---

## 5. NSUE Architecture Migration Readiness Checklist

Source of truth (`docs/nsue-migration/`) remains intact and ready for Phase 5 seeding once live verification passes:
- `NSUE HQ` teamspace (`4286b7741b3081d49595004216109fc3`) + `Teamspace Home` + `NSUE — Digital Administration Headquarters`
- All **9 Executive Offices** (`Presidency`, `General Secretary`, `Education Secretary`, `PRO`, `Financial Secretary`, `International Affairs Secretary`, `Women Affairs Secretary`, `Social Secretary`, `Sports Secretary`)
- **2 Oversight Dashboards** (`President Dashboard`, `General Secretary Dashboard`)
- **2 Restricted Functional Pages** (`Finance and Budget`, `Student Enquiries and Support`)
- **13 Databases**, **200 Properties**, **83 Views**, **11 `Executive Directory` Profiles**, **3 Operational Templates** (`Official Meeting Minutes`, `Project Brief`, `Weekly Executive Report`)
- **MCP Retrieval Limitations Recorded:** `status` option lists (`[]` in schema, recovered from view filters), `formula` expressions (`5`), `rollup` configs (`6`), UI-only ACL member lists, and native DB `+ New` internal templates.
