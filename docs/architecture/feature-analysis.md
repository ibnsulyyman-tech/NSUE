# Complete Feature Analysis

Functional decomposition of the Notion-style productivity platform into 8 independent systems. Each feature distinguishes **Observed Behavior** (from Phase 0) from **Inferred / Proposed Implementation** and records dependencies and complexity (`Low` / `Medium` / `High` / `Very High`).

---

## 2.1 Workspace Management

| Feature | Observed Behavior / UI | Architectural Dependencies | Complexity |
|---|---|---|---|
| **Workspace Creation** | Triggered via Workspace Switcher -> `New workspace` / `Join or create workspace` | Auth, Workspaces DB, Default Seed Pages/Templates | Medium |
| **Workspace Switching** | Switcher lists user's workspaces (`menuitem`), updates active URL/context and `Open on start` preference | Auth Session, Workspace Context, Client Cache | Low |
| **Workspace Settings (`General`)** | Name (`<=65` chars), Emoji/Image icon, Custom landing page, Email digest toggles, Allowed email domains, Full export, Workspace ID, Delete workspace | Workspaces DB, Permissions (Owner/Admin), Export Worker | Medium |
| **Members & Invitations** | `Invite members` button, `People` tab, `Settings -> Upgrade` shows member count (`1 member`), email invite + domain auto-join | Auth, Email Service, Invitations Table, RBAC | Medium |
| **Workspace Roles** | Owner/Admin vs Member vs Guest (`Full access`, `Can edit`, `Can comment`, `Can view` on pages; Admin section for `Teamspaces`) | Permissions Engine, RLS Policies | High |
| **Shared vs Private Spaces** | Sidebar separates `Private` (user-scoped root pages) and `Shared` (explicitly shared or workspace-visible pages) + optional `Teamspaces` | Pages `visibility` / `parent_id`, Permissions ACL | Medium |
| **Workspace Navigation** | `Home`, `Chat`, `Meetings`, `Library`, `Trash` routes scoped by active `workspace_id` | Next.js Router, Workspace Context | Low |

---

## 2.2 Navigation System

| Feature | Observed Behavior / UI | Architectural Dependencies | Complexity |
|---|---|---|---|
| **Collapsible & Resizable Sidebar** | `270px` default (`#f9f8f7`), `Ctrl+\` toggle, drag-resize handle (`role="separator"`), hover edge peek when collapsed, mobile drawer | Layout State (localStorage + user prefs), Responsive Breakpoints | Medium |
| **Nested Pages & Hierarchy** | Recursive `role="treeitem"` list with expand/collapse chevrons; `+` hover action creates child page; topbar breadcrumbs show ancestry | Adjacency / Closure Tree (`pages.parent_id`), Lazy Tree Loading | Medium |
| **Favorites & Recents** | Star toggle in topbar & sidebar `...` menu; `Home` (`Recently visited`) & `Library` (`Recents`, `Favorites`) | User-scoped `favorites` & `page_visits` tables | Low |
| **Quick Navigation & Search** | `Ctrl+K` / `Ctrl+P` opens `Search Notion` split modal with `Best matches` + live right preview pane | Search Index, Keyboard Listener, Preview Fetcher | Medium |
| **Breadcrumbs** | Topbar renders clickable ancestor chain (`Icon + Title / ...`) + `Private`/`Shared` pill | Page Ancestor Query, Topbar | Low |
| **Context Menus & Customization** | Hover `...` opens `Add to Favorites`, `Copy link`, `Duplicate`, `Rename`, `Move to`, `Move to Trash`, `Turn into wiki`, `Open in new tab`, `Open in side peek`; `Customize sidebar` toggles sections & custom tabs | Permissions Check, Sidebar Preferences JSON, Modal Portal | Medium |

---

## 2.3 Page Management

| Feature | Observed Behavior / UI | Architectural Dependencies | Complexity |
|---|---|---|---|
| **Create / Edit / Rename** | `+ New page` in sidebar/Home; inline `40px` title editing updates URL slug & breadcrumbs in real time | Pages CRUD, Slug Generator, Autosave | Low |
| **Delete & Restore (Trash)** | `Move to Trash` soft-deletes page + descendants; `Trash` modal (`30-day` retention) supports Search, Filters, Restore, Permanent Delete | `deleted_at` / `deleted_by` soft delete, Recursive Restore, Cron Purge | Medium |
| **Duplicate & Move** | `Ctrl+D` deep-clones block tree (and optionally subpages); `Ctrl+Shift+P` (`Move to`) reparents page with cycle prevention | Recursive Block Cloner, Tree Cycle Check, Permissions Re-eval | Medium |
| **Archive / Lock Page** | `Lock page` switch in `Actions ...` prevents edits while allowing viewing | `pages.is_locked` flag + Editor read-only mode | Low |
| **Page Icons & Cover Images** | `Add icon` (emoji/custom SVG/upload, `78×78px`), `Add cover` (preset/upload/URL + reposition) | File Storage, Emoji Picker, Page Metadata | Low |
| **Page Permissions** | `Share` popover (`Invite`, `Full access`/`Can edit`/`Can comment`/`Can view`, `General access` link sharing, `Publish` to web) | ACL Table (`permissions`), Inheritance Resolver | High |
| **Page History** | `Version history` modal with timeline list (`Group by 1m`) & preview/restore | `block_versions` / `page_snapshots`, Diff Engine | High |
| **Page Templates** | Home `Featured templates`, blank page `Templates` button, database `+ New template` | Template Cloner, System/Workspace Template Store | Medium |

---

## 2.4 Block Editor Engine

A conventional single-`contenteditable` rich-text editor (e.g., plain Quill/Slate text) **cannot** natively support Notion's block-level drag-and-drop into multi-column grids, two-stage `Esc`/`Ctrl+A` block selection, independent block nesting (`Tab` into toggles/callouts/to-dos), embedded inline databases, and synced blocks.

### Required Block Types & Architecture
- **Text & Headings:** Paragraph (`text`), Headings 1–4 (`header`, `sub_header`, `sub_sub_header`, `h4`), Toggle Headings 1–4.
- **Lists & Containers:** Bulleted list, Numbered list (auto-renumbering per contiguous sibling run), To-do list (checked state + strikethrough), Toggle list (`expanded` local/persisted state + lazy child rendering), Callout (icon + tinted semantic color + child blocks), Quote (left `3px` bar + child support), Divider (`---`).
- **Structured & Media:** Code block (language selector, syntax highlighting via Shiki/CodeMirror/Prism, copy button, `Ctrl+Enter` exit), Simple Table (row/column header flags, cell-level inline text), Image / Video / Audio / File (upload progress, caption, width resize handle), Web Bookmark (OpenGraph metadata card), Embed (sandboxed `iframe` for Figma/YouTube/Loom/Maps/CodePen/Mermaid), Block & Inline Equations (KaTeX).
- **Layout & Meta:** Multi-column (`column_list` + `column` widths up to 5 columns), Tabs (`New`), Synced Block (master `synced_block` + `reference` pointers), Child Page (`page` block) & Link to Page, Table of Contents (auto-computed from heading blocks), Breadcrumb, Button (macro actions).

### Core Editor Subsystems
| Subsystem | Behavior & Technical Requirement | Complexity |
|---|---|---|
| **Slash Commands (`/`)** | Triggered at `/` with prefix filtering across 165 items; keyboard `Up/Down/Enter/Esc`; replaces trigger token with selected block or executes action (`Duplicate`, `Delete`, `Color`) | Medium |
| **Inline Formatting & Mentions** | Floating selection toolbar (`Turn into`, `Color`, `B/I/U/S/Code/Math/Link/Clear/Comment`); `@person`, `@page`, `@date`, `@remind`, `[[page` popovers | High |
| **Block Selection & Multi-Block** | Two-stage `Esc` (caret -> block selection) & `Ctrl+A` (block text -> all blocks); marquee drag selection across blocks | High |
| **Drag-and-Drop (`⋮⋮`)** | Reorder blocks vertically or drop onto left/right edge of another block to split into `column_list` (multi-column) | High |
| **Keyboard Navigation** | Cross-block `ArrowUp`/`ArrowDown` preserving horizontal caret X-coordinate; `Tab`/`Shift+Tab` indent/outdent; `Ctrl+Shift+Up/Down` swap | High |
| **Clipboard & Serialization** | Custom MIME payload (`application/x-notion-blocks` + `text/html` + `text/markdown`); paste URL over selection wraps link; standalone URL offers bookmark/embed | High |
| **Undo / Redo** | Command/operation stack (or Yjs `UndoManager`) tracking block structural ops + inline text edits | High |
| **Autosave & Conflict Handling** | Debounced (~`300–500ms`) incremental block mutations + optimistic revision/CRDT merge so rapid typing never drops blocks | High |

---

## 2.5 Database Engine

Every database separates **Data Source** (`databases`, `database_properties`, `database_records`, `property_values`) from **Views** (`database_views`, filters, sorts, groupings). Every record is also a `page` with full block body.

### Core Engine Features
- **Creation & Schemas:** Inline (`collection_view`) or Full-page (`collection_view_page`); `Add property` modal with 29 types (`Text`, `Number`, `Select`, `Multi-select`, `Status` [3 workflow groups], `Date` [start/end/time], `Person`, `Files & media`, `Checkbox`, `URL`, `Email`, `Phone`, `Place`, `ID`, `Button`, `Relation`, `Rollup`, `Formula`, `Created/Last edited time/by`, AI/Integration props).
- **Relations & Rollups:** 1-way or 2-way synced links (`relations` join table) + Rollup aggregator (`Count`, `Sum`, `Average`, `Min`, `Max`, `Percent checked`, `Show original`). *(Complexity: High)*
- **Formulas:** AST-parsed expression engine (`if`, `lets`, `map`, `filter`, math/date/string helpers) referencing `prop(...)` and related properties. *(Complexity: Very High)*
- **Filters, Sorts, Grouping:** Nested `AND`/`OR` filter tree, multi-column priority sort, primary `Group` + `Sub-group` (`Board` / `Table` / `List`), `Conditional color`. *(Complexity: High)*
- **Templates & Linked Views:** Per-database templates (`+ New template`) pre-filling properties + child blocks; Linked Views (`/linked view`) projecting existing data sources with independent view state. *(Complexity: High)*
- **Pagination / Virtualization:** `Load limit` (`25`/`50`/`100`) + cursor pagination + virtualized rows/columns (`@tanstack/react-virtual`) for large tables. *(Complexity: Medium)*
- **Database Permissions:** Workspace/Page inheritance in MVP; optional row/view-level ACLs for restricted departments/registers. *(Complexity: High)*

### View Type Matrix
| View | Data Requirements | Rendering Requirements | Interaction Requirements | Configuration Options | Responsive Behavior |
|---|---|---|---|---|---|
| **Table** | Ordered records + visible properties + column widths | Sticky header (`36px`), frozen `Name` col (`280px`), `37px` rows, bottom `Calculate` row | Inline cell editing, column resize/drag, row check/open peek, `+ Add property` | Wrap columns, Row height, Vertical lines, Load limit | Horizontal scroll with sticky `Name` column |
| **Board** | Records grouped by `Status`/`Select`/`Person`/`Relation` | Horizontal scrollable columns, colored headers + count badges, stacked cards | Drag cards between columns (updates property value), `+ New page` per column | Group by, Sub-group, Color columns, Card preview/size/layout | Horizontal swipe columns |
| **Gallery** | Records + cover/first-image/page-preview | CSS Grid of cards (`16:10` preview + title + visible properties) + `+ New page` tile | Click card to open peek, hover quick actions | Card preview source, Card size (`S/M/L`), Fit image, Wrap props | 3–4 cols Desktop -> 2 cols Tablet -> 1 col Mobile |
| **Calendar** | Records with a target `Date` prop + `No date` count | 7-col Month/Week grid, today red circle (`Dec 2`), multi-day span bars | Drag event between dates, click `+` on day cell, `< Today >`, `No date` drawer | Date property, Month/Week mode, Show weekends, Center peek default | Compact day cells; day tap opens list |
| **Timeline** | Records with start/end `Date` prop | Horizontal time ruler (`Hour/Day/Week/Month/Quarter/Year`), red today line, optional left table | Drag bar edges to resize duration, drag bar horizontally to shift dates | Timeline by date, Show table toggle, Zoom scale | Horizontal pan; collapses left table on narrow screens |
| **List** | Ordered records + selected compact props | Single-line `30px` rows with icon/checkbox left & right-aligned property chips | Click row to open peek, inline checkbox toggle, `Directly edit page name` | Show icon, Direct edit, Property visibility | Truncates title; wraps/hides trailing chips |

---

## 2.6 Collaboration System

| Feature | Infrastructure Type | Behavior & Dependencies | Complexity |
|---|---|---|---|
| **Sharing & Access Control** | Standard HTTP/DB + RLS | `Share` modal (`Invite`, role dropdown, `General access` link, `Publish` public URL) | High |
| **Comments & Replies** | Standard HTTP/DB + Realtime Push | Inline block-anchored comments (`Ctrl+Shift+M`) + page-level `Discussions`; resolve/reopen threads | Medium |
| **User Mentions (`@person`)** | Standard HTTP/DB + Async Trigger | Autocomplete workspace members -> creates `mentions` + `notifications` row | Low |
| **Notifications (`Inbox`)** | Standard HTTP/DB + Realtime Push | Slide-over `Inbox` (`Pin`, `Unread/Read/Archived`, category filters: Access, Discussions, Mentions, Automations, Updates) | Medium |
| **Page History & Restore** | Standard HTTP/DB + Snapshot Cron | Periodic/explicit `block_versions` snapshots (`Group by 1m` UI), diff preview, 1-click restore | High |
| **Concurrent Editing & Presence** | **Real-Time Infrastructure Required** | Live multi-user cursors, block-level CRDT/Yjs sync via WebSockets, active viewer avatars | Very High |

---

## 2.7 Search System

- **Scopes:** Global workspace search (`Ctrl+K` / `Ctrl+P`), Page-only find (`Ctrl+F`), Trash search, In-database quick search.
- **Indexing:** Full-text PostgreSQL `tsvector` + GIN index over `pages.title`, `blocks.search_text`, and `database_records` titles/text properties, updated incrementally on save.
- **Filters & Ranking:** `Title only`, `Created by`, `In` (parent page/database), `Date` range; ranking prioritizes exact title match > title prefix > recent edit > body content match, respecting user permissions via RLS.
- **UX:** Split-pane modal with instant debounced query, keyboard navigation (`Up/Down/Enter/Ctrl+Enter`), live right preview pane, and recent visits/searches when query is empty. *(Complexity: Medium)*

---

## 2.8 Application Settings

- **Personal Preferences:** Light/Dark/System theme (`Ctrl+Shift+L`), High contrast (`Ctrl+Shift+Alt+L`), Language, Number/Date format, Start week on Monday, Timezone, `Open on start`, View history privacy. *(Complexity: Low)*
- **Notifications:** Per-channel toggles (In-app, Email digests, Webhook/Slack/Discord future hooks). *(Complexity: Low)*
- **Workspace General:** Name, Icon, Custom landing page, Allowed email domains, Full workspace export, Delete workspace. *(Complexity: Medium)*
- **Members & Permissions:** Member/Guest directory, role management, pending invitations. *(Complexity: Medium)*
- **Integrations (`Connections` / `API`):** Token management & webhook/MCP connection registry (post-MVP). *(Complexity: High)*
- **Import & Export:** Import Markdown/CSV/HTML/Word; Export single page / subpages / databases to Markdown & CSV, HTML, or PDF. *(Complexity: Medium–High)*
- **Trash:** Workspace Trash browser with search, `Last edited by` / `In` filters, Restore, and 30-day purge job. *(Complexity: Medium)*
