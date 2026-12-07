# Performance & Scalability Strategy

Architectural plan for keeping interactions responsive (`<100ms` UI feedback, `<300ms` page switches) across large workspaces (`5,000+` pages), heavy documents (`500+` blocks), and large databases (`10,000+` rows).

---

## 1. Bottlenecks & Mitigation Matrix

| Area | Likely Bottleneck | Mitigation Strategy |
|---|---|---|
| **Large Workspaces (1,000s of pages)** | Loading entire nested sidebar tree on boot | Load root `Private`/`Shared`/`Favorites` + 1 level deep (`depth <= 1`) on initial load; lazy-fetch children when expanding chevrons (`parent_id = X`). |
| **Long Pages (500+ blocks)** | Rendering hundreds of heavy React NodeViews (code/tables/embeds) simultaneously | Keep lightweight block NodeViews; collapse `toggle` children lazily (render children only when `expanded = true`); window/virtualize blocks beyond viewport if page block count exceeds `300`. |
| **Large Databases (10,000+ rows)** | Rendering full DOM tables/boards & computing formulas/rollups in browser | Server-side filtering/sorting + cursor pagination (`load_limit`: 25/50/100) + `@tanstack/react-virtual` row/column virtualization for Table/List/Board. |
| **Autosave Traffic** | Saving on every keystroke saturates Postgres & causes race conditions | Client-side debounced patch batching (`350ms` idle or `2s` max wait), optimistic UI state, monotonic `version` check, and dirty-block-only diff payloads (not full-page rewrites). |
| **Full-Text Search** | `ILIKE '%query%'` full table scans | Maintained PostgreSQL `tsvector` + GIN indexes (`pages.search_vector`, `blocks.search_text`) + `pg_trgm` for prefix/fuzzy matching; debounced `150ms` query with `AbortController`. |
| **Rollups & Cross-DB Relations** | N+1 queries evaluating Rollups per visible row | Batch-load `relations` and referenced `property_values` in 1–2 SQL CTE queries per view page; cache computed rollup/formula outputs in `property_values.value_json` with dependency invalidation. |
| **Large Files & Media** | Proxying multi-MB uploads/downloads through Next.js API | Direct-to-Object-Storage presigned PUT uploads + browser image lazy loading (`loading="lazy"`) + responsive thumbnail resizing. |
| **Exports & Imports** | Bulk Markdown/PDF exports blocking request threads | Offload multi-page exports, bulk CSV imports, and 30-day Trash purges to async background workers with job status polling/notifications. |

---

## 2. Caching & Data Loading Architecture

1. **Server & Query Caching (TanStack Query):**
   - Key caches strictly by `[workspaceId, resourceType, resourceId, viewParamsHash]` to guarantee zero cross-workspace cache bleed.
   - Prefetch target page metadata/blocks on sidebar hover (`onMouseEnter` > `100ms`) for near-instant page transitions.
   - Apply optimistic updates for fast local toggles (checkboxes, favorites, sidebar collapse, inline table cells) with automatic rollback on server error.
2. **Database Query Compilation:**
   - Translate `database_view_filters` and `database_view_sorts` into single parameterized SQL queries joining `database_records` with only the needed `property_values` rows (using typed columns `value_number`, `value_date_start`, `value_text`, `value_boolean`).
3. **Version History Storage Efficiency:**
   - Capture periodic `block_versions` checkpoints (e.g., coalescing edits within `1–5 minute` active windows matching Notion's `Group by 1m` UI, plus explicit pre-restore/pre-import checkpoints) rather than storing a full snapshot per keystroke.
4. **Concurrent Editing Scaling (Milestone 10):**
   - Isolate Yjs WebSocket rooms per active `page_id`; persist compacted Yjs binary state + normalized `blocks` projection asynchronously every few seconds and on room disconnect so Postgres stays authoritative for search, exports, and permissions without per-keystroke SQL churn.
5. **Pragmatic Guardrails (No Premature Overengineering):**
   - Defer external search clusters (Meilisearch/Typesense), read replicas, and multi-region Redis until workspace volume exceeds PostgreSQL GIN/single-region thresholds.
