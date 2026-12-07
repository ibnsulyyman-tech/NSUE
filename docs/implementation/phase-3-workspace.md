# Phase 3 — Core Workspace & Page Management Implementation

## 1. Overview

Phase 3 turns the Phase 2 workspace shell into an interactive, persistent Notion-style workspace application supporting multi-workspace switching, nested page hierarchies, full page CRUD, Trash/Restore/Permanent Delete, Breadcrumb navigation, Appearance & Layout controls, and Light/Dark/System theme switching.

## 2. Architecture & Backend Integration (Supabase Only Policy)

- **Exclusive Backend Platform:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) with version-controlled SQL migrations & Row-Level Security (`supabase/migrations/0001_phase3_workspaces_and_pages.sql`).
- **Supabase Access Status During Phase 3:**
  - `get_project_url` confirmed project URL `https://hzgstxjxmmpibikuqjmp.supabase.co`.
  - `list_tables` and `get_publishable_keys` returned `Unauthorized` (missing `SUPABASE_ACCESS_TOKEN` for MCP and no `.env.local` publishable key in the workspace).
- **Clean Repository Abstraction (`src/lib/workspace/repository.ts`):**
  - UI components depend exclusively on the `WorkspaceRepository` interface (`SupabaseWorkspaceRepository` or `ApiWorkspaceRepository`), never on storage internals or `localStorage`.
  - When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured in `.env.local`, `getWorkspaceRepository()` activates `SupabaseWorkspaceRepository`.
  - Until those credentials are supplied, `ApiWorkspaceRepository` persists state via `/api/workspace` (`src/app/api/workspace/route.ts`) to a server-side JSON store (`.data/workspace-dev-store.json`) so page hierarchies survive reloads and Playwright E2E flows run deterministically.

## 3. Dark-Mode SVG Contrast Fix

- Converted 14 extracted Notion SVG assets (`sidebarLeft`, `compose`, `bookshelf`, `questionMarkCircle`, `circleGrid2X2`, `ellipsis`, `ellipsisSmall`, `plusSmall`, `plus`, `page`, `chatBubblePlus`, `calendarDate02`, `sliders`, `arrowChevronSingleDownFillSmall`) into inline React `<svg fill="currentColor">` definitions inside `src/components/ui/NotionIcon.tsx`.
- Verified visually in `tests/visual/artifacts/phase3-workspace-dark.png`: all sidebar and topbar icons now adapt cleanly between `#2c2c2b`/`#7d7a75` (Light) and `#f0efed`/`#ada9a3` (Dark).

## 4. NSUE Domain Neutrality & Scope Boundaries

- Zero NSUE-specific offices, registers, student records, or custom dashboards exist in `src/` or `supabase/migrations/`.
- Full block editor, rich-text editing, database engine/views, realtime collaboration, comments/mentions, and advanced ACLs remain cleanly out of scope for Phase 3.
