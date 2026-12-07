# Block Engine Architecture (Phase 4)

Generic, Notion-compatible recursive block tree stored in Supabase PostgreSQL (`0003_phase4_blocks_engine.sql`). Designed to represent all NSUE HQ pages, 9 isolated Executive Office pages, 3 operational templates, and rich database record bodies without hardcoding NSUE-specific logic.

---

## 1. Data Model (`public.blocks` & `public.block_versions`)

- **Normalized Row-Per-Block:** Each block is an independent row in `public.blocks` with:
  - `id (uuid PK)`, `workspace_id`, `page_id (FK -> pages.id)`
  - `parent_block_id (uuid NULL FK -> blocks.id)` — supports arbitrary nesting inside `toggle`, `callout`, `column_list` -> `column`, `bulleted_list`, `numbered_list`, `to_do`, `table` -> `table_row`, and `synced_block`
  - `type (varchar(48))` — constrained to 30 Notion block primitives (`text`, `heading_1..4`, `bulleted_list`, `numbered_list`, `to_do`, `toggle`, `quote`, `divider`, `callout`, `code`, `table`, `table_row`, `column_list`, `column`, `synced_block`, `equation`, `image`, `video`, `audio`, `file`, `bookmark`, `embed`, `linked_database_view`, `child_page`, `child_database`, `toc`, `breadcrumb`)
  - `position (text)` — LexoRank/base62 fractional index for O(1) sibling reordering
  - `content (jsonb)` — structured rich-text runs (`[{ text, marks, mention?, link? }]`) and block-type properties (`icon`, `checked`, `language`, `viewId`, `databaseId`, `fileId`)
  - `format (jsonb)` — `color`, `backgroundColor` (e.g. `gray_bg` for NSUE isolation callouts), `columnRatio`, `collapsed`
  - `search_text (text)` — denormalized plain text indexed by PostgreSQL GIN (`to_tsvector('english', search_text)`)
  - `version (integer)` — optimistic concurrency counter
  - `deleted_at (timestamptz)` — soft deletion for Trash & undo recovery.

---

## 2. Linked Database View Blocks (`linked_database_view`)

Every NSUE Executive Office Page and Role Dashboard embeds filtered views of central HQ databases (`Executive Task Register`, `Executive Activity Reports`, `Meetings and Minutes`, etc.).
- Represented cleanly as a `linked_database_view` block whose `content` stores `{ databaseId, defaultViewId, showTitle: false }`.
- The actual view configuration (layout, filter predicate, sort rules, visible columns) lives in `public.database_views` with `host_block_id = block.id`, sharing the underlying `database_records` and `property_values` of the source database.

---

## 3. Template Instantiation

Operational templates (`Template: Official Meeting Minutes`, `Template: Project Brief`, `Template: Weekly Executive Report`) are stored as standard `pages` with `is_template = true` and child `blocks` trees. Creating a new page or database record from a template clones the template's `blocks` subtree with freshly generated UUIDs and `parent_block_id` remapping.
