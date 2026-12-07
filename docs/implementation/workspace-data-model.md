# Phase 3 — Workspace & Page Data Model

## 1. TypeScript Domain Models (`src/lib/workspace/types.ts`)

- **`WorkspaceSummary`:** `id`, `name`, `icon`, `slug`, `planTier` (`free | plus | business | enterprise`), `ownerId`, `createdAt`.
- **`PageRecord`:** `id`, `workspaceId`, `parentId (string | null)`, `section ("private" | "shared")`, `title`, `icon`, `cover (string | null)`, `appearance ({ font, smallText, fullWidth })`, `isFavorite`, `isLocked`, `isArchived`, `position`, `ownerId`, `createdAt`, `updatedAt`, `lastVisitedAt`, `deletedAt`.
- **`PageTreeNode`:** Recursive extension of `PageRecord` with `children: PageTreeNode[]`.

## 2. Supabase PostgreSQL Schema (`supabase/migrations/0001_phase3_workspaces_and_pages.sql`)

Defines 5 tables aligned with Phase 1 `docs/architecture/database-architecture.md`:
1. `public.workspaces`
2. `public.workspace_members` (`owner`, `admin`, `member`, `guest`)
3. `public.pages` (`workspace_id`, `parent_id`, `section`, `visibility`, `title`, `icon`, `cover`, `appearance`, `is_locked`, `is_archived`, `position`, `created_by`, `deleted_at`, `deleted_by`)
4. `public.page_favorites` (`(user_id, page_id)`)
5. `public.page_visits` (`(user_id, page_id)`)

### Security & Row-Level Security (RLS)
- RLS is enabled on **all 5 tables**.
- Access uses `public.is_workspace_member(ws_id)` (`SECURITY DEFINER`) checking `auth.uid()` membership, scoped so `private` pages are visible/editable only by `created_by = auth.uid()` while `shared` pages are accessible to workspace members.
- Browser code uses only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` via `@supabase/ssr` (`src/lib/supabase/client.ts`); no service-role keys are referenced in client code.

## 3. Repository Abstraction (`src/lib/workspace/repository.ts`)

- **`WorkspaceRepository` interface** decouples React UI (`WorkspaceProvider`) from persistence (`SupabaseWorkspaceRepository` vs `ApiWorkspaceRepository` backed by `/api/workspace`).
- Switching to live Supabase requires only:
  1. Supplying `SUPABASE_ACCESS_TOKEN` (to apply `0001_phase3_workspaces_and_pages.sql` via Supabase CLI/MCP) or running the SQL migration in the Supabase Dashboard.
  2. Creating `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
