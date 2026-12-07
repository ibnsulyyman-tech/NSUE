# NSUE Migration Gaps & Phase 3 Comparison

**Baseline Compared:** `supabase/migrations/0001_phase3_workspaces_and_pages.sql` + `src/lib/workspace/` (Phase 3) vs. Live NSUE Notion Workspace (`2026-12-02`).

---

## 1. What Phase 3 Already Supports

`0001_phase3_workspaces_and_pages.sql` provides a clean multi-tenant page tree foundation:
- `workspaces` (`id`, `name`, `icon`, `slug`, `plan_tier`, `created_by`, `deleted_at`)
- `workspace_members` (`workspace_id`, `user_id`, `role` in `owner | admin | member | guest`)
- `pages` (`id`, `workspace_id`, `parent_id`, `section` in `private | shared`, `visibility` in `private | workspace | shared_explicit | public_web`, `title`, `icon`, `cover`, `appearance`, `is_locked`, `is_archived`, `position`, `deleted_at`)
- `page_favorites` and `page_visits`
- Supabase RLS enabled on all 5 tables.

---

## 2. Structural & Schema Gaps Required to Recreate NSUE

| Gap Area | NSUE Notion Requirement | Current Phase 3 State | Required Addition (Phase 4+) |
| --- | --- | --- | --- |
| **1. Block Content Engine** | Callouts (isolation warnings), headings, lists, tables, `<mention>` links, and **embedded inline linked database views** (`<database inline="true">`) on all 9 Office Pages, 2 Dashboards, and HQ pages. | `pages` has metadata only; **no `blocks` table**. | Add `blocks` table (`id`, `page_id`, `parent_block_id`, `type`, `content` jsonb, `position`, `deleted_at`) + `linked_database_view` block type. |
| **2. Relational Database Engine** | **13 interconnected databases** (`200` properties total), `select`, `multi_select`, `status`, `date`, `number`, `email`, `phone_number`, `url`, `file`, `person`, `created_time`, `last_edited_time`. | **No `databases`, `database_properties`, or `database_records` tables.** | Implement EAV/JSONB hybrid database schema (`databases`, `database_properties`, `database_records`, `database_relations`) with typed property validation. |
| **3. Cross-DB Relations, Rollups & Formulas** | **39+ relation properties** linking 12 DBs to `Executive Directory` and each other; **6 rollups** on `Executive Directory`; **5 formulas** (`Completed Flag`, `Outstanding Flag`, `Overdue Flag`, `Meeting Month`, `Month`); **`auto_increment_id`** (`Case ID`). | Not implemented. | Add `database_relations` join table + server/SQL evaluation for rollups, date/flag formulas, and PostgreSQL sequence for `Case ID`. |
| **4. Database Views & Linked Views** | **83 saved views** across 4 layouts (`table`, `board`, `calendar`, `timeline`) + per-office **filtered inline linked views** on Office Pages & Dashboards. | Not implemented. | Add `database_views` (`database_id`, `name`, `layout`, `filter_config`, `sort_config`, `group_by`, `visible_properties`) + linked view block references. |
| **5. Fine-Grained Page & Office Isolation ACLs** | 9 isolated Executive Offices (no cross-office leakage), `Finance and Budget` (FinSec + President write, GenSec read-only), `Student Enquiries` (confidentiality levels), Teamspace (`NSUE HQ`) vs Private pages. | `pages.visibility` column exists (`private \| workspace \| shared_explicit \| public_web`), **but no `page_permissions` / `teamspaces` table or RLS enforcement for `shared_explicit`**. | Add `teamspaces`, `teamspace_members`, `page_permissions` (`page_id`, `user_id`, `role`: `full_access \| can_edit \| can_comment \| can_view`), and row-level/view-level filtering policies. |
| **6. File Attachments & Supabase Storage** | 6 `file` properties (`Supporting Receipt`, `Supporting Documents`, `Attachments`, `Related Documents`, `Media Attachments`). | No Storage buckets or file-attachment metadata table wired to DB records. | Configure private Supabase Storage bucket(s) with RLS + signed URL resolution for DB `file` properties and block media. |
| **7. Operational Templates** | 3 multi-section operational templates (`Official Meeting Minutes`, `Project Brief`, `Weekly Executive Report`). | Not implemented. | Support cloning template page/block trees into new DB record pages (`"New from Template"`). |

---

## 3. Recommended Migration Strategy (Phased)

1. **Do NOT alter NSUE in Notion** — keep it as the read-only source of truth until migration is verified.
2. **Phase 4 (Rich-Text & Block Editor):** Add `blocks` table + editor supporting callouts, headings, lists, tables, mentions, and template instantiation.
3. **Phase 5 (Database Engine):** Add `databases`, `database_properties`, `database_views`, `database_records`, `database_relations`, `Case ID` sequence, and formula/rollup evaluators.
4. **Phase 6 (Permissions, Teamspaces & Storage):** Add `teamspaces`, `page_permissions`, and Supabase Storage integration for the 6 file properties.
5. **NSUE Seed & Import Pipeline:** Import the 25 pages, 3 templates, 13 database schemas, 83 views, and 11 `Executive Directory` records from `workspace-hierarchy.json` and `database-schema-mapping.json` into a dedicated `NSUE` workspace in Supabase.
