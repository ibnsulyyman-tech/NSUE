# Database Architecture & Relational Data Model

Normalized PostgreSQL schema designed for multi-tenant workspace isolation, recursive page & block trees, relational database views sharing unified underlying records, soft deletion, version history, and Row-Level Security (RLS).

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ workspace_members : belongs_to
    workspaces ||--o{ workspace_members : has
    workspaces ||--o{ invitations : issues
    workspaces ||--o{ pages : owns
    workspaces ||--o{ databases : owns
    workspaces ||--o{ files : stores
    workspaces ||--o{ activity_logs : audits

    pages ||--o{ pages : parent_of
    pages ||--o{ blocks : contains
    pages ||--o{ block_versions : snapshots
    pages ||--o{ comments : has
    pages ||--o{ permissions : governed_by
    pages ||--o| databases : hosts_full_page

    blocks ||--o{ blocks : nests
    blocks ||--o{ comments : anchors

    databases ||--o{ database_properties : defines
    databases ||--o{ database_views : projects
    databases ||--o{ database_records : stores
    databases ||--o{ relations : links_from

    database_views ||--o{ database_view_filters : applies
    database_views ||--o{ database_view_sorts : applies

    database_records ||--|| pages : backed_by_page
    database_records ||--o{ property_values : holds
    database_properties ||--o{ property_values : types
    database_records ||--o{ relations : connects

    comments ||--o{ mentions : triggers
    users ||--o{ notifications : receives
    users ||--o{ page_favorites : stars
    users ||--o{ page_visits : visits
```

---

## 2. Core Entities & Schema Design

### Identity & Workspaces
- **`users`**: `id (uuid PK)`, `email (citext UNIQUE)`, `display_name`, `avatar_url`, `preferences (jsonb)` (theme, high_contrast, locale, timezone, start_week_on_monday, open_on_start), `created_at`, `updated_at`.
- **`workspaces`**: `id (uuid PK)`, `name (varchar(65))`, `icon (jsonb)`, `slug (text UNIQUE)`, `plan_tier (enum: free, plus, business, enterprise)`, `settings (jsonb)` (custom_landing_page_id, allowed_domains, analytics_enabled, digest_flags), `created_by (uuid FK -> users)`, `created_at`, `deleted_at`.
- **`workspace_members`**: `id (uuid PK)`, `workspace_id (uuid FK)`, `user_id (uuid FK)`, `role (enum: owner, admin, member, guest)`, `joined_at`. Unique `(workspace_id, user_id)`.
- **`invitations`**: `id (uuid PK)`, `workspace_id (uuid FK)`, `email (citext)`, `role`, `invited_by (uuid FK)`, `token_hash (text UNIQUE)`, `expires_at`, `accepted_at`.

### Pages & Recursive Block Tree
- **`pages`**:
  - `id (uuid PK)`, `workspace_id (uuid FK)`
  - `parent_id (uuid NULL FK -> pages.id)` — NULL for root pages
  - `database_id (uuid NULL FK -> databases.id)` — non-NULL when this page is a database row
  - `visibility (enum: private, workspace, shared_explicit, public_web)`
  - `created_by (uuid FK)`, `title (text)`, `icon (jsonb)`, `cover (jsonb)`
  - `appearance (jsonb)` (`font`: default/serif/mono, `small_text`, `full_width`, `toc_enabled`, `discussions_enabled`)
  - `is_locked (boolean)`, `is_template (boolean)`, `position (text)` (fractional index for sidebar ordering)
  - `published_slug (text NULL UNIQUE)`, `deleted_at (timestamptz NULL)`, `deleted_by (uuid NULL)`
  - `search_vector (tsvector)`, `created_at`, `updated_at`.
- **`blocks`**:
  - `id (uuid PK)`, `workspace_id (uuid FK)`, `page_id (uuid FK -> pages.id)`
  - `parent_block_id (uuid NULL FK -> blocks.id)` — recursive nesting inside toggles, callouts, columns, list items, synced blocks
  - `type (varchar(48))` — `text`, `header`, `sub_header`, `sub_sub_header`, `h4`, `bulleted_list`, `numbered_list`, `to_do`, `toggle`, `quote`, `divider`, `callout`, `code`, `table`, `table_row`, `column_list`, `column`, `synced_block`, `equation`, `image`, `video`, `audio`, `file`, `bookmark`, `embed`, `collection_view`, `child_page`, `toc`, `breadcrumb`
  - `position (text)` — fractional index (LexoRank / base62 string) for `O(1)` sibling reordering without rewriting all sibling rows
  - `content (jsonb)` — rich-text inline runs (`[{ text, marks: [...], mention?, link? }]`) and block-specific props (`checked`, `language`, `url`, `synced_source_id`, `database_id`, `view_id`)
  - `format (jsonb)` — `color`, `background_color`, `column_ratio`, `collapsed`
  - `search_text (text)` — denormalized plain text extracted on write for fast FTS indexing
  - `version (int)` — optimistic concurrency counter
  - `deleted_at (timestamptz NULL)`, `created_by`, `updated_by`, `created_at`, `updated_at`.
- **`block_versions`**:
  - `id (uuid PK)`, `page_id (uuid FK)`, `workspace_id (uuid FK)`, `snapshot_number (int)`, `blocks_snapshot (jsonb)` (compressed/delta snapshot of page blocks & title at checkpoint), `created_by (uuid FK)`, `created_at`.

### Databases, Properties, Views & Relations
- **`databases`**:
  - `id (uuid PK)`, `workspace_id (uuid FK)`, `host_page_id (uuid FK -> pages.id)` (full-page DB or inline host page), `title (text)`, `icon (jsonb)`, `description (text)`, `is_locked (boolean)`, `default_template_id (uuid NULL)`, `deleted_at`, `created_at`, `updated_at`.
- **`database_properties`**:
  - `id (uuid PK)`, `database_id (uuid FK)`, `workspace_id (uuid FK)`, `name (text)`, `slug (text)`, `type (enum: title, text, number, select, multi_select, status, date, person, files, checkbox, url, email, phone, place, id, button, relation, rollup, formula, created_time, created_by, last_edited_time, last_edited_by)`
  - `position (text)`, `config (jsonb)` (select options + colors, status 3-group mapping, number format, date format, relation target `target_database_id` + `paired_property_id`, rollup `relation_property_id` + `target_property_id` + `aggregation`, formula `expression` + `ast` + `return_type`), `deleted_at`.
- **`database_views`**:
  - `id (uuid PK)`, `database_id (uuid FK)`, `workspace_id (uuid FK)`, `host_block_id (uuid NULL FK -> blocks.id)` (allows both primary views and **Linked Views** on any page to share the same `database_id`)
  - `name (text)`, `layout (enum: table, board, gallery, calendar, timeline, list, chart, feed, map, dashboard, form)`
  - `position (text)`, `peek_mode (enum: side, center, full)`, `load_limit (int DEFAULT 50)`
  - `visible_properties (jsonb)` (ordered array of `{ property_id, width, visible }`)
  - `group_config (jsonb)` (`property_id`, `sub_group_property_id`, `hide_empty`, `color_columns`, `sort_order`)
  - `layout_config (jsonb)` (`card_preview`, `card_size`, `calendar_date_prop_id`, `calendar_mode`, `show_weekends`, `timeline_start_prop_id`, `timeline_end_prop_id`, `show_table`, `wrap_cells`, `conditional_colors`).
- **`database_view_filters`**:
  - `id (uuid PK)`, `view_id (uuid FK)`, `parent_group_id (uuid NULL FK)` (supports nested `AND`/`OR` filter groups), `logic_operator (enum: and, or)`, `property_id (uuid NULL FK)`, `operator (text)`, `value (jsonb)`, `position (int)`.
- **`database_view_sorts`**:
  - `id (uuid PK)`, `view_id (uuid FK)`, `property_id (uuid FK)`, `direction (enum: asc, desc)`, `position (int)`.
- **`database_records`**:
  - `id (uuid PK)`, `database_id (uuid FK)`, `page_id (uuid UNIQUE FK -> pages.id)`, `workspace_id (uuid FK)`, `auto_id (bigint)` (for `ID` property), `position (text)`, `deleted_at`, `created_by`, `created_at`, `updated_at`.
- **`property_values`**:
  - `record_id (uuid FK -> database_records.id)`, `property_id (uuid FK -> database_properties.id)`, `workspace_id (uuid FK)`
  - Typed sparse columns + JSONB for indexed SQL sorting/filtering without EAV string-cast bottlenecks:
    - `value_text (text NULL)`
    - `value_number (double precision NULL)`
    - `value_boolean (boolean NULL)`
    - `value_date_start (timestamptz NULL)`
    - `value_date_end (timestamptz NULL)`
    - `value_json (jsonb NULL)` (multi-select option IDs, person IDs, files, rich text runs, cached formula/rollup result)
  - Primary Key: `(record_id, property_id)`.
- **`relations`**:
  - `id (uuid PK)`, `source_record_id (uuid FK -> database_records.id)`, `source_property_id (uuid FK -> database_properties.id)`, `target_record_id (uuid FK -> database_records.id)`, `workspace_id (uuid FK)`, `position (text)`.
  - Unique `(source_record_id, source_property_id, target_record_id)`. Bidirectional relations maintain paired rows or query symmetrically via `paired_property_id`.

### Collaboration, Files, Permissions & Activity
- **`comments`**: `id`, `workspace_id`, `page_id`, `block_id (NULL)`, `thread_id`, `parent_comment_id (NULL)`, `author_id`, `content (jsonb)`, `is_resolved (boolean)`, `resolved_by`, `created_at`, `updated_at`, `deleted_at`.
- **`mentions`**: `id`, `workspace_id`, `source_type (page_block, comment)`, `source_id`, `mentioned_user_id`, `created_by`, `created_at`.
- **`notifications`**: `id`, `workspace_id`, `recipient_id`, `category (access, discussion, mention, automation, update, workspace)`, `actor_id`, `resource_type`, `resource_id`, `payload (jsonb)`, `is_read (boolean)`, `is_archived (boolean)`, `created_at`.
- **`files`**: `id`, `workspace_id`, `page_id (NULL)`, `uploaded_by`, `storage_key`, `filename`, `mime_type`, `size_bytes`, `checksum`, `created_at`, `deleted_at`.
- **`permissions`**: `id`, `workspace_id`, `resource_type (page, database, database_view)`, `resource_id`, `subject_type (user, workspace, public)`, `subject_id (uuid NULL)`, `role (full_access, can_edit, can_comment, can_view)`, `created_at`.
- **`page_favorites`** & **`page_visits`**: `(user_id, page_id)` composite keys for Favorites and Recents.
- **`activity_logs`**: `id`, `workspace_id`, `actor_id`, `action`, `resource_type`, `resource_id`, `metadata (jsonb)`, `created_at`.

---

## 3. Indexing, Hierarchy & Query Strategy

1. **Key Indexes:**
   - `pages(workspace_id, parent_id, deleted_at, position)` for sidebar tree & breadcrumbs.
   - `pages USING GIN (search_vector)` + `blocks USING GIN (to_tsvector('english', search_text))` for full-text search.
   - `blocks(page_id, parent_block_id, deleted_at, position)` for O(log N) page hydration.
   - `property_values(property_id, value_text)`, `(property_id, value_number)`, `(property_id, value_date_start)`, `(property_id, value_boolean)` + GIN on `value_json` for fast database View filtering & sorting.
   - `relations(source_record_id, source_property_id)` and `(target_record_id)` for fast Relation/Rollup traversal.
2. **Recursive Hierarchies:** Use `WITH RECURSIVE` CTEs (with a depth guard e.g. `depth <= 32` and visited-array cycle guard) for page breadcrumbs, permission inheritance, subtree soft-delete/restore, and nested block loading.
3. **Why Not One Giant JSONB Document:** Storing blocks and property values as normalized rows prevents write amplification on concurrent edits, enables SQL-level filtering/sorting on database properties, allows relational joins and block-level search/comments/synced-blocks, and keeps RLS enforceable at row granularity.
4. **Rollup & Formula Evaluation:**
   - **Rollups** join `relations` -> `database_records` -> `property_values` and compute aggregation (`count`, `sum`, `avg`, `min`, `max`, `percent_checked`).
   - **Formulas** compile expressions into a safe AST evaluated in TypeScript on read/mutation (with optional cached materialization in `property_values.value_json` invalidated when referenced properties or relations change).
5. **Multi-Tenant Isolation & RLS:** Every table carries `workspace_id`. PostgreSQL RLS policies verify `workspace_members` membership (`user_id = auth.uid()`) AND resource-level `permissions` inheritance before returning or mutating any row.
6. **Soft Deletion & Migrations:** `deleted_at` timestamps enable 30-day Trash recovery while partial indexes (`WHERE deleted_at IS NULL`) keep active queries fast. Schema evolution is managed via versioned SQL migrations (`supabase/migrations/`).

---

## 4. Phase 4 Migration Files Implemented (`supabase/migrations/`)

- `0001_phase3_workspaces_and_pages.sql` — `workspaces`, `workspace_members`, `pages`, `page_favorites`, `page_visits`
- `0002_phase4_teamspaces_and_permissions.sql` — `teamspaces`, `teamspace_members`, `page_permissions`, extended `pages` (`teamspace_id`, `database_id`, `is_template`, `published_slug`, `search_vector`), recursive `can_view_page()` / `can_edit_page()` RLS helpers
- `0003_phase4_blocks_engine.sql` — `blocks`, `block_versions`, GIN search index, page-ACL-scoped RLS
- `0004_phase4_databases_views_and_storage.sql` — `databases`, `database_properties`, `database_views`, `database_records` (+ atomic `auto_id` trigger), `property_values`, `database_relations`, `files`, private `nsue-attachments` bucket + `storage.objects` RLS.
