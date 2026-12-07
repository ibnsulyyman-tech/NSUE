# UI Component Architecture

Component hierarchy strictly bound to the Phase 0 extracted design language (`reference-archive/notion/documentation/design-system.md` & `component-inventory.md`). No alternate design system is introduced; all tokens map directly to `.notion-light-theme` / `.notion-dark-theme` CSS variables (`--c-bacPri`, `--c-bacSec`, `--c-texPri`, `--c-borPri`, `--c-bluBacAccPri`, `--c-shaMDPriOut`, etc.).

---

## 1. Component Hierarchy Diagram

```mermaid
flowchart TD
    Shell["AppShell (.notion-app-inner)"]
    Shell --> Sidebar["Sidebar (270px, #f9f8f7)"]
    Shell --> MainFrame["WorkspaceFrame"]
    Shell --> Portal["OverlayPortal (Modals, Popovers, Toasts)"]

    Sidebar --> Sw["WorkspaceSwitcher"]
    Sidebar --> ModeRail["SidebarModeTabs (Home / Chat / Meetings)"]
    Sidebar --> Secs["SidebarSection (Favorites / Shared / Private)"]
    Secs --> SItem["SidebarItem (Hover +, ...)"]
    Sidebar --> SFooter["SidebarFooter (Customize, Help, Trash)"]

    MainFrame --> Topbar["PageHeader (44px)"]
    MainFrame --> Canvas["MainViewport + SidePeekDrawer"]
    Topbar --> Bc["Breadcrumbs"]
    Topbar --> ShareBtn["Share / Copy / Favorite / Actions (...)"]

    Canvas --> HomeView["WorkspaceHome"]
    Canvas --> LibView["LibraryView"]
    Canvas --> Editor["PageEditor (720px / FullWidth)"]
    Canvas --> DbPage["DatabaseView (Full Page)"]

    Editor --> BlockRen["BlockRenderer (Recursive)"]
    BlockRen --> BlockTb["BlockToolbar (Left Gutter +, Six-Dots)"]
    BlockRen --> Slash["SlashCommandMenu (165 items)"]
    BlockRen --> InlineTb["InlineFormattingToolbar"]
    BlockRen --> InlineDb["DatabaseView (Inline / Linked)"]

    DbPage --> DbToolbar["DatabaseToolbar (Tabs, Filter, Sort, Settings, New)"]
    DbPage --> ViewSwitch["ViewProjectionRouter"]
    ViewSwitch --> TableV["TableView"]
    ViewSwitch --> BoardV["BoardView"]
    ViewSwitch --> GalleryV["GalleryView"]
    ViewSwitch --> CalV["CalendarView"]
    ViewSwitch --> TimeV["TimelineView"]
    ViewSwitch --> ListV["ListView"]

    DbToolbar --> FilterB["FilterBuilder"]
    DbToolbar --> SortB["SortBuilder"]
    DbToolbar --> ViewSet["ViewSettingsPopover"]
    TableV --> PropEd["PropertyEditor (29 Types)"]
    BoardV --> PropEd

    Portal --> CmdMenu["CommandMenu / SearchModal (Ctrl+K)"]
    Portal --> InboxP["InboxDrawer"]
    Portal --> SettingsL["SettingsLayout (Ctrl+,)"]
    Portal --> TrashM["TrashModal"]
    Portal --> ShareM["SharePublishModal"]
    Portal --> ExportM["ExportModal"]
```

---

## 2. Shared Design Primitives (`src/components/ui/`)

| Primitive | Phase 0 Token & Dimension Binding | Reused By |
|---|---|---|
| **`Button`** | Variants: `primary` (`#2783de`, hover `#0077d4`, active `#006bc7`, height `28px`, radius `6px`), `ghost` (hover `--ca-butHovBac`, active `--ca-butPreBac`), `split` (`primary` + `24px` chevron), `icon` (`28×28px` / `20×20px`) | Topbar, Database Toolbar, Modals, Editor headers |
| **`Modal` / `Dialog`** | `--c-popBac`, `--c-shaOutLg` / `--c-shaOutScr`, overlay `--ca-popOveBac`, keyboard `Esc` close, focus trap | SearchModal, SettingsLayout, ExportModal, Center Peek |
| **`Popover` / `DropdownMenu`** | `--c-popBac`, `--c-shaMDPriOut`, radius `8px`–`12px`, nested stacked-panel navigation (`Back` + `Close`) | WorkspaceSwitcher, Page Actions `...`, ViewSettings, Filter/Sort |
| **`CommandMenu`** | Searchable `combobox` + keyboard-navigable `listbox` (`ArrowUp/Down/Enter/Esc`) with section headers & shortcut hints | SearchModal (`Ctrl+K`), SlashCommandMenu (`/`), Actions Palette |
| **`Switch`, `Checkbox`, `Badge`, `Avatar`, `Tooltip`** | Brand blue `#2383e2` active states, `--c-focSha` focus ring, 10 semantic pill colors | Settings, To-do blocks, Status/Select pills, Table checkboxes |
| **`ResizableSplitPane`** | Vertical `role="separator"` with drag + `ArrowLeft/Right` keyboard resizing | Sidebar (`270px`), SidePeekDrawer (`?pm=s`), InboxDrawer |

---

## 3. Specialized Feature Components

### Navigation & Shell (`src/components/shell/`)
- **`AppShell`**: Hosts `.notion-light-theme` / `.notion-dark-theme`, global keyboard shortcut dispatcher (`Ctrl+K`, `Ctrl+\`, `Ctrl+,`, `Ctrl+Shift+L`, `Ctrl+Alt+/`), and URL query router for `?p=<recordId>&pm=s|c`.
- **`Sidebar` / `SidebarSection` / `SidebarItem`**: Virtualizable/lazy-expandable page tree (`role="tree"` / `role="treeitem"`), `Customize sidebar` inline edit mode, hover-reveal `+` and `...` context triggers.
- **`PageHeader` & `Breadcrumbs`**: Fixed `44px` header with collapsed-sidebar `Lock sidebar open` (`≡`) button, clickable ancestor breadcrumbs, `Private`/`Shared` indicator, `Share`, `Copy link`, `Favorite`, `Actions`.

### Block Editor (`src/components/editor/`)
- **`PageEditor`**: Manages page header (`Add icon`, `Add cover`, `Add comment`, `40px` title), `720px` vs `100%` width toggle, font family class (`Default` / `Lyon-Text` / `iawriter-mono`), right-edge heading minimap, and Tiptap editor instance.
- **`BlockRenderer` & `BlockToolbar`**: Renders recursive block NodeViews (`Heading`, `List`, `Todo`, `Toggle`, `Callout`, `Quote`, `Code`, `SimpleTable`, `Columns`, `SyncedBlock`, `Equation`, `Media`, `Bookmark`, `Embed`) with left-gutter `+` & `⋮⋮` drag/context handle (`Ctrl+/`).
- **`SlashCommandMenu` & `InlineFormattingToolbar`**: Floating portals anchored to caret/selection coordinates (`@floating-ui/react`).

### Database Views (`src/components/database/`)
- **`DatabaseView`**: Shared data controller (`useDatabaseQuery(databaseId, viewId)`) fetching schema, records, filters, sorts, and computed fields, passing normalized props to the active layout component.
- **View Projections (`TableView`, `BoardView`, `GalleryView`, `CalendarView`, `TimelineView`, `ListView`)**: Pure layout projections sharing **`PropertyEditor`** (polymorphic cell renderer/editor for all 29 types), **`FilterBuilder`**, and **`SortBuilder`**.
- **Responsive Adaptation**: Below `768px`, `DatabaseToolbar` automatically switches inline `ViewTabs` to a compact `DropdownPill` (`To Do v`) and folds secondary buttons into `ViewSettingsPopover`.

### Settings & Collaboration (`src/components/modals/`)
- **`SettingsLayout`**: Two-column modal (`Search settings` + grouped tab rail on left, form panel on right) for Preferences, Notifications, Workspace General, Members, Import, and Trash (`TrashModal`).
- **`SharePublishModal` & `CommentThreadPanel`**: Access list + General access + Publish tab; inline & page-level comment threads.
