# Implementation Roadmap (Milestones 1–12)

Dependency-aware build plan separating the **Core MVP (Milestones 1–9 + core M11)** from **Advanced / Post-MVP Capabilities (Milestone 10, advanced M5/M7/M11, M12 hardening)**.

---

## Scope Classification
- **Essential MVP:** Milestones 1, 2, 3, 4, core 5 (Callout/Code/Simple Table/Media/Columns), 6, core 7 (Table/Board/Gallery/Calendar/List/Timeline + Filter/Sort/Group/Side Peek/Linked Views/Templates), 8, 9, and basic Import/Export (Markdown & CSV).
- **Post-MVP / Phase 2+ Enhancements:** Real-time Yjs multi-cursor co-editing (Milestone 10), Chart/Feed/Map/Dashboard/Form views, Synced Blocks, Mermaid/KaTeX/Audio, PDF Export, Third-Party OAuth Integrations, Notion AI/Notetaker, SAML SSO/SCIM.

---

## Milestone Dependency Sequence

```mermaid
flowchart LR
    M1["M1: Foundation & Shell"] --> M2["M2: Workspace & Sidebar"]
    M1 --> M9["M9: Auth & Permissions"]
    M2 --> M3["M3: Page Management"]
    M9 --> M2
    M3 --> M4["M4: Block Editor Core"]
    M4 --> M5["M5: Advanced Blocks & Media"]
    M3 --> M6["M6: Database Engine"]
    M6 --> M7["M7: Database Views & Props"]
    M4 --> M8["M8: Search & Filters"]
    M6 --> M8
    M4 --> M10["M10: Realtime Collaboration"]
    M9 --> M10
    M5 --> M11["M11: Settings, Import & Export"]
    M7 --> M11
    M10 --> M12["M12: Visual Regression & Perf"]
    M11 --> M12
```

---

## Detailed Milestones

### Milestone 1: Application Foundation & Visual Shell *(MVP)*
- **Deliverables:** Next.js + TypeScript + Tailwind setup; Phase 0 CSS token stylesheet (`light` & `dark` themes from `design-system.md`); `AppShell` (`270px` resizable sidebar, `44px` topbar, main viewport, overlay portal); PostgreSQL schema migrations baseline.
- **Dependencies:** None.
- **Technical Risks:** CSS token drift from Phase 0; layout shift when collapsing sidebar.
- **Acceptance Criteria:** App shell matches Phase 0 `1440×900`, `1280×800`, `768×1024`, `390×844` layout geometry; `Ctrl+\` & `Ctrl+Shift+L` toggle sidebar & dark mode.
- **Testing:** Component render tests + Playwright viewport layout check against Phase 0 screenshots.

### Milestone 2: Workspace & Sidebar Navigation *(MVP)*
- **Deliverables:** Workspace creation & switcher; `Home` dashboard (`Recently visited`, quick templates); `Library` (`Recents`, `Favorites`, `Shared`, `Private`); recursive Sidebar page tree (`Private` / `Shared` / `Favorites`) with lazy child loading & `Customize sidebar`.
- **Dependencies:** M1, initial M9 auth/session scaffolding.
- **Technical Risks:** Tree flicker on reorder/expand; stale sidebar cache after page rename.
- **Acceptance Criteria:** Expanding/collapsing nested pages persists across reload; `Breadcrumbs` & `Favorites` update optimistically.
- **Testing:** Integration tests for tree queries & cycle guards; E2E sidebar navigation test.

### Milestone 3: Page Management *(MVP)*
- **Deliverables:** Page CRUD, `Move to` (`Ctrl+Shift+P`), `Duplicate` (`Ctrl+D`), `Lock page`, Icon & Cover pickers, Soft Delete -> `Trash` modal (`Restore` / `Permanent Delete`), Page Templates, `Appearance & layout` (`Default`/`Serif`/`Mono`, `Small text`, `Full width`).
- **Dependencies:** M2.
- **Technical Risks:** Recursive subtree move/delete performance & orphan cleanup.
- **Acceptance Criteria:** Deleting/restoring a parent page cascades cleanly to descendants; `Locked` pages disable editor mutations.
- **Testing:** Unit tests for recursive CTE move/delete; E2E page lifecycle test.

### Milestone 4: Block Editor Foundation *(MVP)*
- **Deliverables:** Tiptap/ProseMirror block tree adapter mapped to `blocks` table; Title (`40px`), Paragraph, H1–H4, Bullet/Numbered/To-do/Toggle lists, Quote, Divider; Markdown rules; `165`-item `/` Slash Command Menu (core subset wired); Inline Formatting Toolbar; two-stage `Esc`/`Ctrl+A` selection; debounced autosave (`350ms`).
- **Dependencies:** M3.
- **Technical Risks:** Browser IME/selection bugs across custom block wrappers; autosave race conditions overwriting newer edits.
- **Acceptance Criteria:** All Phase 0 keyboard shortcuts (`Ctrl+B/I/U/E/K/D`, `Tab`/`Shift+Tab`, `Ctrl+Shift+Up/Down`, `Ctrl+/`) work deterministically and persist cleanly.
- **Testing:** Editor unit/transaction tests + Playwright typing/slash-command E2E suite.

### Milestone 5: Advanced Block Functionality *(Core in MVP; Specialized Post-MVP)*
- **Deliverables:** **MVP:** Callout, Code Block (syntax highlight + `Ctrl+Enter` exit), Simple Table, `⋮⋮` drag-and-drop reordering & `2–5` multi-column splits (`column_list`), File/Image upload (signed storage URLs), Web Bookmark. **Post-MVP:** Video/Audio players, Synced Blocks, KaTeX Equations, Mermaid, Tabs, Rich External Embeds.
- **Dependencies:** M4.
- **Technical Risks:** Column-drop hitboxes with `@dnd-kit` inside ProseMirror; XSS/SSRF in bookmarks & SVG uploads.
- **Acceptance Criteria:** Dragging a block onto the right edge of another creates a 2-column layout; uploaded images load only for authorized workspace members.
- **Testing:** Drag-and-drop Playwright tests, security tests for signed URLs & SSRF blocker.

### Milestone 6: Database Engine *(MVP)*
- **Deliverables:** `databases`, `database_properties`, `database_records`, `property_values`, `relations`; SQL query compiler for Filter (`AND`/`OR`), Sort, Group, and Cursor Pagination; **MVP properties:** Title, Text, Number, Select, Multi-select, Status, Date, Person, Checkbox, URL, Email, Phone, Files, ID, Created/Edited audit props; **Phase 2:** Relation, Rollup, Formula AST evaluator.
- **Dependencies:** M3, M4 (each record is a `page`).
- **Technical Risks:** N+1 queries on relations/rollups; formula recursion cycles & type mismatches.
- **Acceptance Criteria:** Filtering/sorting/grouping 1,000+ rows executes server-side in `<150ms`; Relation + Rollup + Formula updates recompute accurately.
- **Testing:** Comprehensive Vitest suite for SQL compiler, Rollup aggregations, and Formula edge cases.

### Milestone 7: Database Views & Properties *(MVP)*
- **Deliverables:** `DatabaseView` shell + `ViewSettingsPopover` + `FilterBuilder` + `SortBuilder` + `PropertyEditor`; **MVP Views:** Table (TanStack Table + Virtualizer), Board (drag cards across columns), Gallery, Calendar, Timeline, List; Side Peek (`?p=<id>&pm=s`), Center Peek & Full Page record editors; Linked Database Views (`/linked view`) & Database Templates (`+ New template`). **Post-MVP:** Chart, Feed, Map, Dashboard, Form.
- **Dependencies:** M6, M5 (`dnd-kit`).
- **Technical Risks:** Timeline horizontal drag/resize smoothness; keeping multiple Linked Views on the same page synchronized on mutation.
- **Acceptance Criteria:** Creating or editing a record in any Linked View immediately reflects across Table/Board/Calendar/Timeline/Gallery/List views and Side Peek.
- **Testing:** Cross-view mutation E2E tests + visual checks against Phase 0 `database-views/` screenshots.

### Milestone 8: Search & Filters *(MVP)*
- **Deliverables:** `Ctrl+K` / `Ctrl+P` `Search` split modal with live preview pane, `Title only` / `Created by` / `In` / `Date` filters, `Trash` search, `Ctrl+F` in-page find, and PostgreSQL `tsvector` + GIN indexing triggers.
- **Dependencies:** M4, M6.
- **Technical Risks:** Stale `search_text` after block edits; unauthorized search leaks.
- **Acceptance Criteria:** Newly edited block text is searchable within `<1s`; private/unshared pages never appear in other users' search results.
- **Testing:** Permission-scoped search integration tests + keyboard navigation E2E.

### Milestone 9: Authentication & Permissions *(MVP)*
- **Deliverables:** Login/Signup/OAuth flows; `workspace_members` roles (`owner`, `admin`, `member`, `guest`); `Share` & `Publish` modals; Page/Database ACL inheritance & top-level isolation; PostgreSQL RLS policies across all tables; Invitations & `activity_logs`.
- **Dependencies:** M1 (auth shell hardened here across all M2–M8 endpoints).
- **Technical Risks:** RLS recursion performance on deeply nested pages; privilege escalation via Linked Views.
- **Acceptance Criteria:** Automated security test suite confirms User B cannot access User A's Private pages, restricted databases, files, or search hits via API or direct SQL.
- **Testing:** Negative-authorization API & RLS test suite (`403`/`404` checks).

### Milestone 10: Collaboration & Real-Time Functionality *(Post-MVP / Phase 2)*
- **Deliverables:** Inline & page-level Comments + `@mentions`; `Inbox` slide-over drawer with category filters & realtime push; `Version history` snapshots & restore; Yjs WebSocket co-editing & presence cursors.
- **Dependencies:** M4, M9.
- **Technical Risks:** Divergent state between Yjs doc binary and normalized `blocks` rows on disconnect/reconnect.
- **Acceptance Criteria:** Two browser sessions editing the same page simultaneously converge without data loss; `@mention` delivers an Inbox notification in `<2s`.
- **Testing:** Multi-browser Playwright concurrent-edit E2E tests.

### Milestone 11: Settings, Import & Export *(Basic in MVP; Full Post-MVP)*
- **Deliverables:** **MVP:** `Settings & members` modal (`Preferences`, `Notifications`, `General`, `Members`), Markdown & CSV Import/Export. **Post-MVP:** HTML/Word/PDF Export worker, Notion JSON/Zip full workspace export, third-party app importers.
- **Dependencies:** M5, M7, M9.
- **Technical Risks:** Malformed CSV/Markdown edge cases; headless PDF memory spikes.
- **Acceptance Criteria:** Round-tripping a page with headings, lists, code, and a table via Markdown Export -> Import preserves block structure cleanly.
- **Testing:** Golden-file parser/serializer tests.

### Milestone 12: Visual Regression, Testing & Optimisation *(MVP Gate + Hardening)*
- **Deliverables:** Playwright visual regression suite compared against Phase 0 screenshots (`1440×900`, `1280×800`, `768×1024`, `390×844`, Light & Dark); Lighthouse & bundle audit; load testing (`5,000` pages, `10,000` DB rows); accessibility (WCAG 2.2 keyboard/ARIA) audit.
- **Dependencies:** M1–M11.
- **Technical Risks:** Flaky visual diffs from fonts/animations.
- **Acceptance Criteria:** Zero critical/high security issues; P95 page load `<300ms`; visual parity verified across core shell, editor, and database views.

---

## Phase 4 Status Update (NSUE Data Architecture & Migration Foundation)

- **Completed in Phase 4:**
  - Supabase SQL migrations `0002` (Teamspaces & Page/Database Permissions + recursive RLS), `0003` (Block Engine + Version Snapshots), and `0004` (13-DB Relational Engine, Typed Property Values, Views, Relations, `CASE-#` Auto-ID, and Private Storage Bucket).
  - Updated architecture specs (`block-engine-architecture.md`, `database-engine-architecture.md`, `permission-and-rls-architecture.md`, `storage-architecture.md`).
  - TypeScript domain types, database view/filter/sort/rollup/formula engine (`src/lib/workspace/database-engine.ts`), block/database/permission/storage repository layer, and Notion-matched UI foundations (Teamspace & Permission Share modal + Block & Database View foundation supporting `Table`, `Board`, `Calendar`, `Timeline`, `List`, and Linked Views).
- **Pending Live Supabase Credentials:** Applying `0001`–`0004` migrations to the user's live Supabase project and seeding NSUE data via `docs/nsue-migration/workspace-hierarchy.json` & `database-schema-mapping.json`.
