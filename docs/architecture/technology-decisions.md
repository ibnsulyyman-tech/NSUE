# Technology Selection & Architectural Trade-Offs

Technology evaluation grounded in Phase 0 observations and Phase 1 architectural requirements. Every major choice compares concrete alternatives and distinguishes **MVP Essential** vs **Later Phase**.

---

## 1. Frontend Framework & Styling

### Recommended: **Next.js (App Router) + React 19 + TypeScript + Tailwind CSS + Phase 0 CSS Design Tokens**
- **What it does:** Full-stack React framework with App Router layouts, Server Components, Server Actions/Route Handlers, TypeScript strict typing, and utility styling bound to Notion's extracted CSS custom properties (`--c-bacPri`, `--c-texPri`, etc.).
- **Why suitable:** Supports instant SPA-like client navigation (`Sidebar` + `Side Peek` URL state `?p=...&pm=s`), SSR/RSC for initial workspace shell & public Notion Sites, and strict type safety across 29 property types and 20+ block schemas.
- **Limitations:** App Router caching & client-heavy editor boundaries require clear `"use client"` isolation around the interactive Editor & Database canvas.
- **Alternatives:** Vite + React SPA + separate Express/Fastify API (simpler client bundling, loses unified SSR/public site rendering & server actions); Remix (strong data loading, smaller ecosystem for rich-text/database libraries).
- **Timing:** **Essential immediately (Milestone 1).**

---

## 2. Rich-Text & Block Editor Engine

### Comparison Matrix
| Criterion | **Tiptap / ProseMirror (with Custom NodeViews)** | **BlockNote** | **Lexical** | **Fully Custom `contenteditable` Engine** |
|---|---|---|---|---|
| **Extensibility & Custom Blocks** | Very High (`Node.create`, React `NodeViewRenderer`) | Medium-High (wraps ProseMirror/Tiptap, opinionated schema) | High (`DecoratorNode` / `ElementNode`) | Unlimited, huge engineering cost |
| **Nested Blocks (`Tab`, Toggles, Callouts)** | Strong via recursive ProseMirror schema or block-wrapper nodes | Built-in outliner-style block nesting | Good via nested element nodes | High effort (browser selection quirks) |
| **Drag-and-Drop (`⋮⋮` & Columns)** | Good with custom gutter overlay + `dnd-kit`/ProseMirror transactions | Built-in drag handle, harder to customize Notion-exact 5-column drops | Custom implementation needed | Custom implementation needed |
| **Serialization (JSON / HTML / MD)** | Native `ProseMirror` JSON + clean block-tree mapper | Block JSON + MD/HTML | JSON + MD/HTML | Custom |
| **Collaboration (Yjs)** | First-class (`y-prosemirror` / `@tiptap/extension-collaboration`) | Built-in `Yjs` support | `@lexical/yjs` available | Very hard to build safely |
| **Keyboard & IME Handling** | Battle-tested across browsers/IME (`ProseMirror` core) | Inherits ProseMirror | Strong, some IME edge cases | High bug risk |
| **Performance (hundreds of blocks)** | High with lazy NodeViews & virtualized/windowed long pages | Good for medium docs; abstraction adds overhead | Very high DOM reconciliation | Depends on virtualizer |

### Recommendation: **Tiptap (ProseMirror Core) with Notion-Normalized Block Adapter (MVP)**
- **Why suitable:** Gives battle-tested selection, undo/redo, IME composition, Markdown input rules, `@`/`/` suggestion popups, and seamless `y-prosemirror` upgrade path, while allowing React NodeViews for Callout, Toggle, Code Block (Shiki/CodeMirror), Simple Table, Columns, Equation (KaTeX), and Embedded Database Views.
- **Trade-off vs BlockNote:** BlockNote is faster on Day 1 for a generic block editor, **but** Notion's exact `720px` layout, `165`-item `/` menu, exact inline formatting toolbar (`Turn into`, `Color`, `Skills`), multi-column edge-drop behavior, and DB record synchronization are cleaner to build directly on Tiptap/ProseMirror without fighting BlockNote's opinionated UI wrappers.
- **Timing:** **Essential immediately (Milestone 4–5)**; Yjs collaboration extension added in Milestone 10.

---

## 3. Database & Storage Engine

### Recommended: **PostgreSQL (via Supabase) with Hybrid Relational + Typed Sparse Columns + JSONB**
- **What it does:** Stores relational workspace/page/block trees, typed database `property_values`, FTS `tsvector` indexes, and enforces tenant/page isolation via Row-Level Security (RLS).
- **Why suitable:**
  - Native `WITH RECURSIVE` handles nested pages & blocks.
  - Typed sparse columns (`value_text`, `value_number`, `value_date_start`, `value_boolean`) + `value_json` allow real B-tree indexed `WHERE` / `ORDER BY` queries across database views without converting the entire workspace into an unqueryable blob.
  - Built-in RLS aligns directly with Phase 0's `Private` / `Shared` / `General access` security model.
- **Limitations:** Extremely high-frequency keystroke writes shouldn't hit Postgres per character — requires client debouncing (`300–500ms`) or Yjs batching.
- **Alternatives:** MongoDB (poor relational joins & no native RLS), SQLite/Turso (fast single-region, weaker multi-user RLS/JSONB/FTS ecosystem).
- **Timing:** **Essential immediately (Milestone 1–3).**

---

## 4. Backend & Background Processing

### Recommended: **Next.js Route Handlers / Server Actions + Supabase Edge Functions (or Node Worker Queue for Exports)**
- **What it does:** Handles authenticated mutations, database query compilation, permission checks, signed file upload URLs, and async jobs (Markdown/PDF export, 30-day Trash purge, email digests).
- **Why suitable:** Minimizes operational overhead in MVP (single TypeScript codebase) while isolating heavy tasks (headless PDF export / bulk workspace import) into background jobs.
- **Alternatives:** Separate Go/Python microservice (unnecessary complexity for MVP; can be extracted later if formula/export CPU load grows).
- **Timing:** Next.js server layer **immediately**; async worker/cron **Milestone 11**.

---

## 5. Real-Time Infrastructure

### Recommended: **Two-Tier Real-Time Strategy**
1. **Tier 1 (Milestone 6–9 — Standard DB + Push):** **Supabase Realtime (Postgres Changes / Broadcast)** for Inbox notifications, comment updates, and database view refreshes when collaborators edit rows.
2. **Tier 2 (Milestone 10 — Co-Editing):** **Yjs CRDT over WebSockets (`y-websocket` / Hocuspocus or Supabase Realtime Yjs provider)** for simultaneous multi-user editing in the same page + presence cursors.
- **Why suitable:** Avoids forcing complex CRDT state synchronization onto Day-1 single-user/small-team CRUD while keeping the Tiptap editor 100% Yjs-ready.
- **Alternatives:** Liveblocks (fast managed DX, vendor lock-in & per-MAU cost); custom OT (prohibitively complex).

---

## 6. Supporting Libraries

| Capability | Recommended Choice | Alternatives | Timing |
|---|---|---|---|
| **Drag & Drop** | `@dnd-kit/core` + `@dnd-kit/sortable` | `react-beautiful-dnd` (unmaintained), Pragmatic DnD | Milestone 4 & 7 (Block reorder, Board columns, Table columns) |
| **Table View Engine** | `@tanstack/react-table` + `@tanstack/react-virtual` | AG Grid (heavy, proprietary styling), custom HTML `<table>` | Milestone 7 (Column resizing, pinning, virtualization) |
| **Search Indexing** | PostgreSQL `tsvector` + `pg_trgm` (behind `SearchProvider` interface) | Meilisearch, Typesense, Algolia | Milestone 8 (FTS immediately; external engine only if >500k blocks) |
| **File Storage** | S3-compatible Storage / Supabase Storage (private buckets + signed URLs) | Local disk (not scalable), Cloudinary (media-only) | Milestone 5 |
| **Authentication** | Supabase Auth (Email/Password, Google OAuth, Magic Link) | Auth.js, Clerk | Milestone 1 / 9 |
| **Client State & Caching** | TanStack Query (server cache + optimistic updates) + Zustand (ephemeral UI/sidebar/peek state) | Redux Toolkit, SWR | Milestone 1 |
| **Validation & Serialization** | Zod (API/block/property schemas) + `marked`/`turndown` | Yup, Valibot | Milestone 1 & 11 |
| **Code & Math Rendering** | Shiki / CodeMirror 6 (code blocks) + KaTeX (equations) + Mermaid | Highlight.js, MathJax | Milestone 5 |
| **Testing** | Vitest (unit/formula/query engine) + Playwright (E2E & Phase 0 visual regression) | Jest, Cypress | Milestone 1–12 |
