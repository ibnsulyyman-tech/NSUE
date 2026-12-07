# Modular System Architecture

Designed as a cleanly decoupled, domain-agnostic productivity platform composed of **13 bounded modules**, avoiding monolithic components or tight coupling between editor, database views, and workspace administration.

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    UI["Client UI Shell (Next.js App Router + React + Design Tokens)"]
    NAV["Navigation Module (Sidebar, Breadcrumbs, Library, Peek Router)"]
    EDIT["Block Editor Module (ProseMirror/Tiptap + Custom Blocks + Dnd)"]
    DBUI["Database Views Module (Table, Board, Gallery, Calendar, Timeline, List)"]

    API["Application API & Server Actions Layer"]
    AUTH["Authentication Module"]
    PERM["Permissions & Policy Engine (RBAC + ACL + RLS)"]
    WS["Workspace Management Module"]
    PAGE["Page Management Module"]
    DBE["Database Query, Relation, Rollup & Formula Engine"]
    SEARCH["Search & Indexing Module"]
    COLLAB["Collaboration & Realtime Sync Module"]
    NOTIF["Notifications & Inbox Module"]
    FILES["File Management Module"]
    SETTINGS["Settings Module"]
    IMPEXP["Import & Export Module"]

    PG[("PostgreSQL + RLS + Full-Text GIN")]
    OBJ[("Object Storage (S3 / Supabase Storage)")]
    WSOCK["Realtime / WebSocket Broker"]
    JOBS["Background Jobs / Edge Workers"]

    UI --> NAV
    UI --> EDIT
    UI --> DBUI
    NAV --> API
    EDIT --> API
    EDIT --> WSOCK
    DBUI --> API
    DBUI --> WSOCK

    API --> AUTH
    API --> PERM
    API --> WS
    API --> PAGE
    API --> DBE
    API --> SEARCH
    API --> COLLAB
    API --> NOTIF
    API --> FILES
    API --> SETTINGS
    API --> IMPEXP

    WS --> PERM
    PAGE --> PERM
    DBE --> PERM
    SEARCH --> PERM
    FILES --> PERM
    COLLAB --> NOTIF
    COLLAB --> WSOCK
    IMPEXP --> JOBS
    IMPEXP --> FILES

    AUTH --> PG
    PERM --> PG
    WS --> PG
    PAGE --> PG
    DBE --> PG
    SEARCH --> PG
    COLLAB --> PG
    NOTIF --> PG
    SETTINGS --> PG
    FILES --> OBJ
    FILES --> PG
```

---

## 2. Module Specifications

### 1. Authentication Module
- **Responsibilities:** Sign-up, login, session lifecycle, OAuth providers, password reset, MFA/Passkey extension points.
- **Dependencies:** Identity Provider (Supabase Auth / Auth.js), `users` table.
- **Inputs / Outputs:** Credentials/OAuth tokens -> signed JWT/HTTP-only session cookie + `UserContext`.
- **Data Ownership:** Auth identities & sessions (never exposed to client storage as raw tokens).
- **Technical Decision:** Use server-verified HTTP-only session cookies with JWT claims (`sub`, `email`) propagated to PostgreSQL RLS (`auth.uid()`).

### 2. Workspace Management Module
- **Responsibilities:** Create/switch/delete workspaces, workspace metadata (`name`, `icon`, `custom_landing_page`), member directory, invitations.
- **Dependencies:** Authentication, Permissions, Page Management (for seeding welcome pages).
- **Inputs / Outputs:** Workspace mutations -> `WorkspaceDTO`, `WorkspaceMember[]`.
- **Data Ownership:** `workspaces`, `workspace_members`, `invitations`.
- **Technical Decision:** Strict tenant isolation via `workspace_id` on every domain entity and RLS enforcement.

### 3. Navigation Module
- **Responsibilities:** Sidebar tree hydration (`Private`, `Shared`, `Favorites`, `Recents`), `Home`/`Chat`/`Meetings` modes, `Library` routes, URL peek state (`?p=<id>&pm=s`), breadcrumbs, sidebar customization prefs.
- **Dependencies:** Page Management, Permissions, Search, Settings.
- **Inputs / Outputs:** Tree expand/collapse, reorder, route transitions -> breadcrumb chain & active page/peek state.
- **Data Ownership:** Client layout state (`sidebar_width`, `is_collapsed`) + `user_sidebar_preferences`.
- **Technical Decision:** Lazy-load nested child pages beyond depth 2 on chevron expand to keep initial workspace boot fast.

### 4. Page Management Module
- **Responsibilities:** Page CRUD, recursive move (`Move to` with cycle detection), duplicate (`Ctrl+D`), soft delete & Trash restore (`30-day` purge), lock toggle, icon/cover assignment, page templates, version snapshots.
- **Dependencies:** Permissions, File Management, Collaboration (versions), Search (reindex trigger).
- **Inputs / Outputs:** Page commands -> `PageRecord`, `BreadcrumbNode[]`, `PageSnapshot`.
- **Data Ownership:** `pages`, `page_templates`, `block_versions`.
- **Technical Decision:** A page is the universal addressable container; both standalone documents and database rows resolve through Page Management.

### 5. Block Editor Module
- **Responsibilities:** Render & edit typed block trees (`[data-block-id]`), slash commands (`/`), Markdown shortcuts, inline formatting toolbar, `⋮⋮` drag-and-drop, column splitting, two-stage selection, clipboard MIME serialization, debounced autosave.
- **Dependencies:** Page Management, File Management, Search, Collaboration (CRDT/Yjs sync), Database Engine (for inline `collection_view` blocks).
- **Inputs / Outputs:** Block operations / Yjs updates -> persisted `blocks` rows + `search_text` extraction.
- **Data Ownership:** `blocks` (tree structure, `type`, `properties`, `format`, `position`).
- **Technical Decision:** Treat blocks as normalized relational records with fractional indexing (`position`) rather than one unindexed page blob, enabling block-level links, comments, synced blocks, and incremental saves.

### 6. Database Engine Module
- **Responsibilities:** Database schemas, 29 property types, `Relation` linking, `Rollup` aggregations, `Formula` AST compilation & evaluation, multi-view projection (`Table`, `Board`, `Gallery`, `Calendar`, `Timeline`, `List`), `Filter` (`AND`/`OR`), `Sort`, `Group`, Linked Views, Database Templates.
- **Dependencies:** Page Management (every row is a `page`), Permissions, Search.
- **Inputs / Outputs:** `ViewQuerySpec` (`view_id`, filters, sorts, cursor) -> `DatabaseQueryResult` (records + computed Rollup/Formula values).
- **Data Ownership:** `databases`, `database_properties`, `database_views`, `database_view_filters`, `database_view_sorts`, `database_records`, `property_values`, `relations`.
- **Technical Decision:** Server-side query compiler translates view filters/sorts into parameterized SQL over `property_values`, while `Rollup` and `Formula` evaluation run in a deterministic pure-TypeScript evaluator shared between server and client optimistic updates.

### 7. Search Module
- **Responsibilities:** Global `Ctrl+K` search (`Title only`, `Created by`, `In`, `Date`), Trash search, In-page `Ctrl+F` highlight, preview snippet extraction.
- **Dependencies:** Permissions (strict result filtering), Page Management, Block Editor, Database Engine.
- **Inputs / Outputs:** `SearchQuery` -> ranked `SearchHit[]` + preview blocks.
- **Data Ownership:** Full-text `tsvector` columns & GIN indexes (`search_documents` materialized or indexed columns).
- **Technical Decision:** PostgreSQL `tsvector` + `pg_trgm` handles up to hundreds of thousands of blocks per workspace with zero external search cluster in MVP, while keeping a clean `SearchProvider` interface for future Meilisearch/Typesense scaling.

### 8. Collaboration Module
- **Responsibilities:** Comments (`inline` & `page discussions`), replies, resolve/reopen, `@mentions`, real-time presence/cursors, version snapshots (`block_versions`) & restore.
- **Dependencies:** Permissions, Notifications, Block Editor, Realtime Broker.
- **Inputs / Outputs:** Comment mutations, Yjs awareness/doc deltas -> broadcast events & persisted threads.
- **Data Ownership:** `comments`, `mentions`, `block_versions`.
- **Technical Decision:** Decouple async persistence/comments (standard HTTP + Realtime DB change push) from low-latency co-editing (Yjs WebSocket rooms per active page).

### 9. File Management Module
- **Responsibilities:** Presigned upload URLs, MIME/size validation, image/video/audio/PDF attachment metadata, signed download URLs, orphan garbage collection.
- **Dependencies:** Permissions, Object Storage.
- **Inputs / Outputs:** Upload intent -> signed PUT URL + `FileAsset` record -> signed/authorized read URL.
- **Data Ownership:** `files` metadata table + object storage buckets.
- **Technical Decision:** Never make private workspace buckets public; serve private assets via short-lived signed URLs or authenticated proxy route verifying `page_id` access.

### 10. Notifications Module
- **Responsibilities:** In-app `Inbox` drawer (`Unread & read`, `Unread`, `Archived`), category filtering (`Access`, `Discussions`, `Mentions`, `Updates`, `Workspace`), optional email digest dispatch.
- **Dependencies:** Collaboration, Permissions, Background Jobs.
- **Inputs / Outputs:** Domain events (`MENTION_CREATED`, `COMMENT_REPLIED`, `PAGE_SHARED`) -> `notifications` rows + WebSocket badge push.
- **Data Ownership:** `notifications`.

### 11. Permissions Module
- **Responsibilities:** Central Policy Decision Point (`canView`, `canComment`, `canEdit`, `canAdmin`), workspace roles, page-level ACLs, ancestor inheritance with explicit override (`Private` vs `Shared` vs `Public` link), database/view access enforcement.
- **Dependencies:** Authentication, Workspace Management, Page Management.
- **Inputs / Outputs:** `(userId, resourceType, resourceId, action)` -> `boolean` + PostgreSQL RLS helper functions.
- **Data Ownership:** `permissions`, `public_links`.
- **Technical Decision:** Enforce permissions at **both** API/Service layer and PostgreSQL RLS so no client query or Linked Database View can bypass row/page visibility.

### 12. Settings Module
- **Responsibilities:** User preferences (`theme`, `high_contrast`, `language`, `timezone`, `start_week_on_monday`, `open_on_start`), notification preferences, workspace settings.
- **Dependencies:** Authentication, Workspace Management.
- **Inputs / Outputs:** Settings patch -> validated `UserPreferences` / `WorkspaceSettings`.
- **Data Ownership:** `user_preferences`, `workspaces.settings` JSONB.

### 13. Import & Export Module
- **Responsibilities:** Parse Markdown, CSV, HTML, DOCX into normalized blocks/databases; serialize pages/databases/subpages into Markdown + CSV `.zip`, HTML, or printable PDF.
- **Dependencies:** Page Management, Block Editor, Database Engine, File Management, Background Jobs.
- **Inputs / Outputs:** Uploaded import file -> created `Page`/`Database`; Export job -> downloadable `.zip` or `.pdf` in `files`.
- **Data Ownership:** `import_export_jobs`.
- **Technical Decision:** Small single-page Markdown/CSV operations run synchronously; multi-page subtrees and PDF rendering run asynchronously in background workers to avoid HTTP timeouts.
