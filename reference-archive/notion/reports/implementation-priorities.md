# Implementation Priorities (Post-Phase 0 Roadmap)

Recommended phased build order for reconstructing the Notion web application in Phase 1+, derived from the architectural dependencies and complexity observed in `https://app.notion.com/`.

---

## Priority 1 (P0) — Design System, App Shell & Navigation Core
1. **Design Tokens & Theme Engine:** Implement the `light-theme` / `dark-theme` CSS custom property system (`--c-bacPri`, `--c-bacSec`, `--c-texPri`, `--c-borPri`, `--c-bluBacAccPri`, elevation shadows, focus rings, `44px` topbar, `270px` sidebar).
2. **Application Shell:** Collapsible, drag-resizable left Sidebar (`Ctrl+\`), `Home`/`Chat`/`Meetings` mode rail, nested hierarchical Page Tree (`Private` / `Shared` / `Favorites`), hover actions (`+`, `...`), Topbar breadcrumbs, and responsive Tablet/Mobile drawer collapse.
3. **Workspace Home & Library:** `Home` dashboard (`Recently visited` cards, quick templates) and `Library` tabs (`Recents`, `Favorites`, `Shared`, `Private`).
4. **Global Search (`Ctrl+K`) & Trash:** Split-pane Search modal with live filtering + preview pane, and Trash modal with restore / permanent delete.

## Priority 2 (P1) — Block-Based Rich Document Editor
1. **Block Tree State & Undo/Redo Engine:** Typed block nodes (`[data-block-id]`) with parent/child nesting (`Tab`/`Shift+Tab`), two-stage `Esc` / `Ctrl+A` selection, and atomic operation-history undo/redo.
2. **Core Block Types & Markdown Input Rules:** Page title (`40px`), Headings H1–H4 (including Toggle Headings), Paragraph, Bulleted/Numbered/To-do/Toggle lists, Quote, Callout, Divider, Code block (syntax-highlighted + `Ctrl+Enter` exit), Simple Table.
3. **Slash Command Menu (`/`) & Inline Formatting Toolbar:** Filterable `/` command palette (`role="listbox"`), floating selection toolbar (`Turn into`, Color/Background 10-color palette, Bold/Italic/Underline/Strike/Code/Link/Clear), and block `⋮⋮` drag-and-drop reordering + multi-column (`2–5 columns`) creation.
4. **Page Appearance & Export:** Font switcher (`Default` / `Serif` / `Mono`), `Small text`, `Full width`, `Lock page`, TOC minimap, Markdown/HTML/PDF export.

## Priority 3 (P2) — Relational Database Engine & Views
1. **Data Source & Schema Engine:** Typed properties (`Text`, `Number`, `Select`, `Multi-select`, `Status`, `Date`, `Person`, `Checkbox`, `URL`, `Email`, `Phone`, `Files & media`, audit fields `Created/Last edited`).
2. **Core 6 Views + Record Peek:**
   - **Table View** (inline cell editing, column resize, property add/hide)
   - **Board View** (Kanban grouping by Status/Select + drag between columns)
   - **List View** (compact rows with right-aligned metadata)
   - **Gallery View** (responsive card grid)
   - **Calendar View** (7-column month/week grid + `No date` tray)
   - **Timeline View** (horizontal Gantt scale + today indicator)
   - **Side Peek / Center Peek / Full Page** record editor (`?p=<id>&pm=s`)
3. **Query Pipeline:** Per-view Filter (AND/OR groups), Multi-sort, Group/Sub-group, Property visibility, Search, and Linked Database Views (`/linked view`).
4. **Relational & Computed Properties:** `Relation` (1-way/2-way), `Rollup` aggregations, `Formula` expression evaluator, and Database Templates.

## Priority 4 (P3) — Collaboration, Settings & Advanced Blocks
1. **Sharing, Comments & Inbox:** Share/Publish modal, inline & page discussions, `@mentions`, Inbox drawer with notification filters, and Version history timeline.
2. **Settings & Import/Export:** `Ctrl+,` Settings modal (`Preferences`, `Notifications`, `Workspace General`, `Import` for Markdown/CSV/HTML).
3. **Advanced Blocks & Integrations:** Synced blocks, KaTeX math equations, Mermaid diagrams, Tabs, Buttons, Embeds/Bookmarks, and AI assistant integration.
