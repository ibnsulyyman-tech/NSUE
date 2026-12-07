# Database Engine Architecture (Phase 4)

Relational, Notion-compatible database engine (`0004_phase4_databases_views_and_storage.sql`) supporting all **13 NSUE databases**, **200 properties**, **83 views**, cross-database relations, rollups, formulas, and auto-increment IDs (`CASE-#`).

---

## 1. Core Tables

1. **`public.databases`**: Metadata for full-page (`is_inline = false`) and inline (`is_inline = true`) databases, `host_page_id`, `default_template_id`, `auto_id_prefix` (e.g. `"CASE-"`), and atomic `next_auto_id` counter.
2. **`public.database_properties`**: Typed column definitions supporting all 21 Notion property types (`title`, `text`, `number`, `select`, `multi_select`, `status`, `date`, `person`, `file`, `checkbox`, `url`, `email`, `phone_number`, `auto_increment_id`, `relation`, `rollup`, `formula`, `created_time`, `created_by`, `last_edited_time`, `last_edited_by`), with `config` JSONB storing select/status options, relation targets, rollup aggregations, and formula expressions.
3. **`public.database_records`**: Every database row is backed 1:1 by a `page` (`page_id UNIQUE FK -> pages.id`) so opening any row in Side Peek / Center Peek / Full Page renders its full block body (e.g., all 11 `Executive Directory` profile pages). Trigger `trg_database_records_auto_id` atomically allocates `auto_id`.
4. **`public.property_values`**: Hybrid sparse-column + JSONB storage (`value_text`, `value_number`, `value_boolean`, `value_date_start`, `value_date_end`, `value_json`) indexed per column type for fast SQL filtering and sorting.
5. **`public.database_relations`**: Normalized join table `(source_record_id, source_property_id, target_record_id)` backing all 39+ cross-database links (with `Executive Directory` as the central executive hub).

---

## 2. Views & Layouts (`public.database_views`)

Supports all view types discovered across NSUE's 83 views:
- **`table`** — Column widths, sorting, grouping (e.g. `Tasks by Department`, `Council Overview`), row peek (`side | center | full`).
- **`board`** — Kanban columns grouped by `status` or `select` (e.g. `Board View by Status`).
- **`calendar`** — Month/week grid anchored to a `date` property (e.g. `Calendar View by Deadline`, `Content Calendar`).
- **`timeline`** — Gantt bars spanning `start_date` -> `end_date` (e.g. `Project Timeline`).
- **`list`** & **`gallery`** — Compact vertical list / card grid.

Each view stores `filter_config` (nested `AND`/`OR` predicate groups), `sort_config`, `group_config`, `visible_properties`, and `layout_config`. Linked views on Executive Office Pages set `host_block_id` to their host `linked_database_view` block.

---

## 3. Rollups, Formulas & Evaluation

- **Rollups** (`Executive Directory`: `Tasks per Executive`, `Completed Tasks`, `Outstanding Tasks`, `Overdue Tasks`, `Projects per Executive`, `Meetings Attended Count`): Evaluated server-side by joining `database_relations` -> `database_records` -> `property_values` with aggregation (`count`, `count_values`, `sum`, `avg`, `checked`, etc.).
- **Formulas** (`Completed Flag`, `Outstanding Flag`, `Overdue Flag`, `Meeting Month`, `Month`): Evaluated safely in TypeScript via an expression/AST evaluator (`src/lib/workspace/database-engine.ts`) from row property values without `eval()`.
