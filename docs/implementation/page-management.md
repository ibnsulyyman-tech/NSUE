# Phase 3 — Page Management & Navigation Specification

## 1. Implemented Workspace Sidebar (`WorkspaceSidebar.tsx`)

- **Workspace Switcher:** Switch between workspaces (`Personal Workspace`, `Team Sandbox`), create a new workspace (`SettingsModal`), or open `Settings & Appearance…`.
- **Primary Navigation:** `Search or ask` (`Ctrl+K`), `Home` (`/workspace`), `New page`, `Trash` (with live deleted-page count badge).
- **Sections:**
  - `Favorites` (dynamically appears when any page is starred).
  - `Shared` (with `+` create shared page action and empty state `+ Start collaborating`).
  - `Private` (with `+` create private page action and recursive multi-level tree).
- **Per-Page Tree Row (`role="treeitem"`):**
  - Expand/collapse disclosure chevron (`▾` / `▸`) for nested hierarchies.
  - Hover/focus actions: `+` (`Add subpage inside <page>`) and `...` (`Page actions` context menu: `Add/Remove Favorites`, `Rename`, `Duplicate`, `Move to`, `Copy link`, `Archive`, `Move to Trash`).
- **Collapse & Resize:** `Close sidebar` / `Lock sidebar open` (`Ctrl+\`), draggable vertical resize handle (`210px–420px`, `270px` default), and `< 768px` mobile slide-over drawer.

## 2. Implemented Page Operations & Navigation (`[pageId]/page.tsx`, `WorkspaceTopbar.tsx`, `WorkspaceModals.tsx`)

| Operation | Entry Points | Behavior |
| :--- | :--- | :--- |
| **Create Root Page** | Sidebar `New page`, `+` in `Private`/`Shared`, Home `+ New page` card | Creates page in active workspace/section and routes to `/workspace/<id>` |
| **Create Nested Page** | Sidebar row `+`, Page canvas `+ Add subpage` | Sets `parentId`, inherits parent `section`, auto-expands parent tree node |
| **Rename Page** | Inline `40px` title input (`Enter`/blur) or `... -> Rename` modal | Persists immediately and updates sidebar + breadcrumbs |
| **Change Icon & Cover** | `78×78` icon button (16 presets); `Add cover` / `Change cover` (6 gradients + `Remove cover`) | Updates page metadata immediately |
| **Duplicate Page** | Topbar `... -> Duplicate` or Sidebar `... -> Duplicate` | Clones page metadata with `(Copy)` suffix and opens new route |
| **Move Page** | Topbar/Sidebar `... -> Move to` (`MovePageModal`) | Moves page to `Private` root, `Shared` root, or inside any non-descendant page (prevents cycles) |
| **Favorites** | Topbar star (`★`/`☆`) or Sidebar `... -> Add/Remove Favorites` | Toggles `isFavorite` and updates `Favorites` sidebar section |
| **Archive / Restore** | Topbar/Sidebar `... -> Archive` -> Page banner `Unarchive` | Hides archived pages from active tree without moving to Trash |
| **Trash / Restore / Delete** | `Move to Trash` -> `TrashModal` -> `Restore` or `Delete permanently` (explicit confirmation dialog) | Soft-deletes subtree (`deletedAt`), restores safely (detaches to root if parent stays deleted), or permanently deletes |
| **Breadcrumbs & History** | Topbar `←` / `→` buttons & ancestor links (`Parent / Child`) | Navigates cleanly across nested levels |
| **Appearance & Lock** | Topbar `...` (`Full width`, `Small text`, `Font: Serif/Default`, `Lock page`) & `SettingsModal` (`Light`, `Dark`, `Use system setting`) | Disables title/icon/cover edits when locked; applies live width/font/theme |
