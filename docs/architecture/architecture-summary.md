# Phase 1 Architecture Summary & Final Review

**Status:** Complete — Ready for Phase 2 (after User Review & Approval)  
**Source of Truth:** `reference-archive/notion/` (`77` screenshots, `6` MP4 recordings, `9` documentation files, `3` reports, `770` CSS tokens, `39` SVG icons)

---

## 1. Consistency & Compatibility Verification
- **Data Model <-> System Architecture:** Every one of the 13 modules in `system-architecture.md` maps cleanly to explicit tables in `database-architecture.md` with clear data ownership and zero circular module dependencies.
- **Editor <-> Database Compatibility:** Unified by design: every `database_record` is backed 1:1 by a `page` (`pages.database_id`), so record bodies use the exact same `PageEditor` / `blocks` engine, while inline & linked databases embed cleanly inside pages as `collection_view` blocks (`database_views.host_block_id`).
- **UI Design System Fidelity:** All component specs in `component-architecture.md` use Phase 0's measured CSS variables (`#fff`, `#f9f8f7`, `#2c2c2b`, `#2783de`, `270px` sidebar, `44px` topbar, `720px` content column, `40/30/24/20/16/13.6px` type scale).
- **NSUE Domain Separation:** Verified zero NSUE-specific logic in core modules; NSUE's 13 databases, 8 isolated offices, and restricted Finance/Student Case workflows are modeled purely via workspace configuration (`nsue-use-case.md`).

---

## 2. Executive Summary of Architectural Decisions

### Recommended Technology Stack
- **Frontend:** Next.js (App Router) + React 19 + TypeScript + Tailwind CSS + Phase 0 CSS Custom Properties
- **Client State:** TanStack Query (server cache & optimistic mutations) + Zustand (ephemeral sidebar/peek/UI state)
- **Block Editor:** **Tiptap (ProseMirror Core)** with custom React NodeViews + `@dnd-kit` (block & column drag-and-drop) + Shiki/CodeMirror 6 (code) + KaTeX (equations)
- **Database Views:** `@tanstack/react-table` + `@tanstack/react-virtual` (Table) + custom Board, Gallery, Calendar, Timeline, List views sharing a unified SQL query compiler
- **Database & Auth:** **PostgreSQL (Supabase)** with typed sparse property columns (`property_values`), `tsvector` + GIN full-text search, and Row-Level Security (RLS)
- **Storage & Jobs:** Private Object Storage (S3 / Supabase Storage) with signed URLs + Edge Functions / Background Worker for exports & Trash purge
- **Real-Time:** Tier 1 (Supabase Realtime Postgres Changes/Broadcast for Inbox/Comments/DB sync) -> Tier 2 (Yjs WebSockets for multi-user co-editing in Milestone 10)
- **Testing:** Vitest (unit/formula/compiler) + Playwright (E2E + Phase 0 visual regression)

### Core Architecture & Database Model
- **13 Modular Boundaries:** Auth, Workspace, Navigation, Page Management, Block Editor, Database Engine, Search, Collaboration, File Management, Notifications, Permissions, Settings, Import/Export.
- **Normalized Relational Schema:** Separates `workspaces`, `pages` (recursive `parent_id`), `blocks` (recursive `parent_block_id` + fractional `position`), `databases`, `database_properties`, `database_views` (supporting multiple layouts + Linked Views), `database_records`, `property_values` (typed sparse columns + JSONB), `relations`, `comments`, `notifications`, `files`, `permissions`, `block_versions`, `activity_logs`.

### Editor & Database Engine Recommendations
- **Editor:** Tiptap/ProseMirror over a Notion-normalized block schema gives reliable IME, Undo/Redo, Markdown shortcuts, `/` command suggestions, inline toolbar, and clean Yjs upgrade path without fighting BlockNote's wrapper UI or reinventing `contenteditable`.
- **Database Engine:** Decoupled Data Source + View Projections compiled to parameterized SQL over typed sparse `property_values` columns, paired with a deterministic TypeScript evaluator for `Rollup` and `Formula` ASTs.

### Collaboration & Security Strategy
- **Collaboration:** Standard HTTP + Realtime push for comments, mentions, Inbox, and DB updates first; Yjs CRDT WebSocket rooms introduced cleanly in Milestone 10 without schema rewrites.
- **Security:** Defense-in-depth combining HTTP-only session cookies, Zod input validation, central `Permissions` resolver, PostgreSQL RLS on `workspace_id` + `permissions` inheritance, top-level page isolation, SSRF-protected bookmark fetch, and signed private file URLs.

---

## 3. Essential MVP Feature List (vs Post-MVP)

### Essential MVP (Milestones 1–9 + Core M11)
1. Auth, Workspace creation/switching, Members & Invitations, RBAC + Page ACLs + RLS.
2. AppShell (`270px` resizable/collapsible sidebar, `44px` topbar, `Home`, `Library`, `Breadcrumbs`, `Favorites`, `Recents`, Light & Dark themes, Responsive desktop/tablet/mobile).
3. Page CRUD, `Move to`, `Duplicate`, `Lock`, Icon/Cover, `Trash` (restore/delete), Page Templates, `Default`/`Serif`/`Mono` + `Full width`.
4. Block Editor: Title, Paragraph, H1–H4, Bullet/Numbered/To-do/Toggle lists, Quote, Divider, Callout, Code Block, Simple Table, `/` Slash Menu, Inline Formatting Toolbar, `⋮⋮` Drag-and-Drop + 2–5 Columns, Image/File uploads, URL Bookmarks, Debounced Autosave.
5. Database Engine & Core Views: Table, Board, Gallery, Calendar, Timeline, List; 15+ core property types + Relation/Rollup/Formula; Filter (`AND`/`OR`), Sort, Group, Property Visibility; Side/Center/Full Peek; Linked Views & Database Templates.
6. Global `Ctrl+K` Search (with filters & preview pane) + `Ctrl+F` in-page find.
7. Settings (`Preferences`, `General`, `Members`) + Markdown & CSV Import/Export.

### Excluded from MVP (Deferred to Phase 2+ / Milestone 10+)
- Real-time multi-cursor Yjs co-editing & presence avatars (M10)
- Comments, `@mentions`, Inbox drawer & Version History diffing (M10)
- Database `Chart`, `Feed`, `Map`, `Dashboard`, `Form` layouts
- Synced Blocks, KaTeX Equations, Mermaid diagrams, Tabs, Automation Buttons
- Headless PDF Export, Third-Party OAuth Integrations (`Slack`, `Drive`, `Figma`, `Jira`), Notion AI / Notetaker, SAML SSO / SCIM

---

## 4. Development Sequence, Major Risks & Outstanding Decisions

### Development Sequence
`M1 Foundation/Shell` -> `M2 Workspace/Sidebar` -> `M3 Page Management` -> `M4 Block Editor Core` -> `M5 Advanced Blocks/Media` -> `M6 Database Engine` -> `M7 Database Views & Peek` -> `M8 Search` -> `M9 Auth/Permissions/RLS Hardening` -> *(MVP Complete)* -> `M10 Realtime Collaboration` -> `M11 Full Import/Export & Settings` -> `M12 Visual Regression & Performance Hardening`.

### Highest-Risk Engineering Challenges
1. **Block Editor Drag-and-Drop & Multi-Column Edge Drops:** Combining ProseMirror cursor/selection stability with `@dnd-kit` column splitting requires careful transaction mapping and testing.
2. **Database Formula & Rollup Dependency Graph:** Preventing cyclic relations/formulas and keeping server/client query results consistent on large datasets.
3. **RLS Performance on Recursive Hierarchies:** Deeply nested page permission inheritance inside Postgres RLS must avoid slow per-row recursive joins (mitigate with materialized ancestor paths or bounded depth CTEs).
4. **Autosave vs Co-Editing Consistency:** Incremental block-level patches must cleanly bridge to Yjs CRDT state in Milestone 10 without data loss.

### Trade-Offs Behind Recommended Stack
- **Tiptap/ProseMirror vs BlockNote:** Slightly slower initial setup than BlockNote, but gives full control over Notion's exact UI, column blocks, and DB integration.
- **PostgreSQL Hybrid Sparse Columns vs Pure JSONB:** More columns/indexes to maintain, but unlocks real SQL sorting/filtering/range queries on Numbers, Dates, and Booleans without full-table JSON scans.
- **Deferred Yjs (Milestone 10):** Avoids early CRDT operational complexity while keeping editor state Yjs-compatible from Milestone 4.

### Decisions Requiring Further Research Before/During Phase 2
1. Exact **Dark Mode secondary token overrides** (since Phase 0 captured `:root` light defaults + `.notion-app-inner` `#191919`/`#f0efed`, derive/verify full dark semantic token table visually against `dark-mode-to-do-list.png`).
2. Exact **Formula 2.0 function subset** required for MVP vs NSUE flags.
3. Exact **HTML/Markdown clipboard paste** edge-case rules (Word/Google Docs lists & nested tables).
4. **Database row-level permission model** (confirm whether View-scoped RLS + top-level Database isolation fully satisfies NSUE's Finance/Student Case confidentiality without per-cell ACL overhead).
