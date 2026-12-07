# Feature Traceability Matrix (Phase 0 -> Phase 1)

Maps every feature from `reference-archive/notion/` (`feature-inventory.md`, `application-map.md`, `missing-features.md`) to its Phase 0 capture status, missing evidence, and Phase 1 architectural priority.

**Allowed Statuses:**
- `Captured and documented`
- `Partially captured`
- `Not captured`
- `Not applicable`
- `Requires further research`

---

| Domain | Feature | Status | Phase 0 Evidence | Missing Evidence / Gap Explanation | Priority |
|---|---|---|---|---|---|
| **Shell** | Workspace Home (`/home`) | Captured and documented | `home-desktop-1440x900.png`, `home-fullpage-1440x900.png`, `home-options-menu.png` | None (widget customization submenu items not expanded individually) | P0 |
| **Shell** | Collapsible & Resizable Sidebar | Captured and documented | `sidebar-home-tab-default.png`, `sidebar-collapsed.png`, `sidebar-and-navigation.mp4` | None | P0 |
| **Shell** | Sidebar Mode Tabs (`Home`/`Chat`/`Meetings`) | Captured and documented | `sidebar-chat-tab.png`, `01-meetings-desktop-1440x900.png` | None | P1 |
| **Shell** | Customize Sidebar Mode | Captured and documented | `sidebar-customize-mode.png`, `sidebar-customize-add-tab.png` | Drag-reordering custom sections not videoed | P2 |
| **Shell** | Workspace Switcher & Account Options | Captured and documented | `workspace-switcher-open.png`, `workspace-switcher-account-options.png` | Multi-workspace switching behavior with >1 workspace | P1 |
| **Shell** | Library (`Recents`/`Favorites`/`Shared`/`Private`) | Captured and documented | `library-recents.png`, `library-favorites-empty.png`, `library-private.png` | Populated `Shared` and `Favorites` states | P0 |
| **Shell** | Responsive Layouts (`1440`/`1280`/`768`/`390`) | Captured and documented | `desktop/`, `tablet/`, `mobile/` PNGs + `responsive-walkthrough.mp4` | Mobile dark mode & mobile side-peek drawer | P0 |
| **Nav** | Nested Page Tree & Breadcrumbs | Captured and documented | `welcome-to-notion-page.png`, `sidebar-item-hover.png`, `application-map.md` | Multi-level (>2 deep) tree expansion screenshot | P0 |
| **Nav** | Global Search (`Ctrl+K`) & Filters | Captured and documented | `search-modal-default.png`, `search-modal-query.png`, `search-modal-empty-with-filter.png` | `Created by` and `In` filter dropdown open states | P1 |
| **Nav** | Trash Modal & Restore | Captured and documented | `trash-modal.png`, live restore tested on `Phase0 Test DB` | Populated Trash list screenshot | P1 |
| **Editor** | Blank Page, Title, Cover, Icon | Captured and documented | `blank-page-empty-state.png`, `welcome-to-notion-page.png` | Cover image upload/reposition & emoji picker popover | P0 |
| **Editor** | Core Text & Lists (`H1–H4`, Bullet, Num, Todo, Toggle, Quote, Divider) | Captured and documented | `all-basic-blocks-and-code-table.png`, `editor-walkthrough.mp4`, `editor-computed-styles.json` | Heading 4 & Toggle Heading live render | P0 |
| **Editor** | Callout, Code Block & Simple Table | Captured and documented | `all-basic-blocks-and-code-table.png`, `editor-with-simple-table.png` | Code language picker & table row/col context menu | P1 |
| **Editor** | Slash Command Menu (`/` - 165 items) | Captured and documented | `slash-command-menu-open.png`, `editor-system.md` | Screenshots of scrolled sections inside `/` menu | P0 |
| **Editor** | Inline Formatting Toolbar & AI Skills | Captured and documented | `inline-formatting-toolbar.png` | Color picker sub-popover (`A`) & Link input popover | P0 |
| **Editor** | Block Drag-and-Drop (`⋮⋮`), Columns & Block Menu | Partially captured | Keyboard `Ctrl+/` & column options documented in `editor-system.md` | Visual screenshot of left-gutter `⋮⋮` menu & active 2-column block drop indicator | P1 |
| **Editor** | Media Blocks (Image, Video, Audio, File, Bookmark, Embed) | Partially captured | Bookmark observed in `database-record-side-peek.png`; `/` options captured | Live upload progress, image resize handles, embed iframe states | P2 |
| **Editor** | Synced Blocks, KaTeX Equations, Mermaid, Tabs, Button | Partially captured | Listed in `/` menu & `fonts-manifest.json` (`KaTeX_*`) | Visual capture of rendered equation/Mermaid/Tabs/Synced block border | P3 |
| **Editor** | Clipboard Paste & Rich Serialization | Requires further research | Help docs summarized in `editor-system.md` | Exact HTML/Markdown/Notion-MIME paste conversion matrix | P1 |
| **DB** | Table, Board, Gallery, Calendar, Timeline, List Views | Captured and documented | `database-views/` (7 PNGs) + `to-do-list-database-default.png` + `database-walkthrough.mp4` | Timeline with populated date-ranged task bars | P1 |
| **DB** | Chart, Feed, Map, Dashboard, Form Views | Partially captured | Listed in `database-add-view-menu.png` & `/` menu | Visual rendering of populated Chart/Form/Feed/Map/Dashboard | P3 |
| **DB** | 29 Property Types Picker | Captured and documented | `database-property-types.png`, `table-add-property-grid.png` | Individual cell editors for all 29 types | P1 |
| **DB** | Relations & Rollups | Requires further research | Property types captured; NSUE schema documented in `docs/NSUE-*` | Live relation picker modal & rollup configuration popover UI | P2 |
| **DB** | Formula Engine (Formulas 2.0) | Requires further research | Property type captured; Help summary in `database-system.md` | Formula editor modal, autocomplete UI & exact function grammar | P2 |
| **DB** | Filter, Sort, Group & Property Visibility | Captured and documented | `database-filter-menu.png`, `database-sort-menu.png`, `database-view-settings-menu.png` | Advanced AND/OR filter builder modal screenshot | P1 |
| **DB** | Side Peek / Center Peek / Full Page Record View | Captured and documented | `database-record-side-peek.png` (`?pm=s`) | Center Peek modal visual screenshot | P1 |
| **DB** | Database Templates & Linked Views | Partially captured | Documented via Help & `New` split dropdown (`More add options`) | Live `+ New template` editor banner & `/linked view` source picker | P2 |
| **Collab** | Share & Publish Modals | Captured and documented | `page-share-popover.png`, `page-publish-popover.png` | `General access` & `Advanced` sub-menus | P1 |
| **Collab** | Inbox & Notification Filters | Captured and documented | `inbox-open-empty.png`, `inbox-filter-menu.png` | Populated Inbox notification items & read/archive actions | P2 |
| **Collab** | Comments & Discussions | Partially captured | Trigger buttons in `inline-formatting-toolbar.png` & `database-record-side-peek.png` | Active comment thread popover, replies & resolved state | P2 |
| **Collab** | Version History | Partially captured | `page-version-history.png` | Populated revision list & diff highlight (gated/no edits on sample page) | P2 |
| **Collab** | Real-Time Concurrent Editing & Presence | Not captured | None (single-user workspace) | Multi-user live cursors, presence avatars, conflict behavior | P3 |
| **Admin** | Settings & Members (`Preferences`, `Notifications`, `General`, `Import`, `Connections`, `Upgrade`) | Captured and documented | 6 Settings PNGs + `dark-mode-to-do-list.png` | `People`, `Sidebar`, `Teamspaces`, `Developer`, `Notion MCP` tabs | P1 |
| **Admin** | Export (`PDF`, `HTML`, `Markdown & CSV`) | Captured and documented | `export-modal.png`, `export-format-dropdown.png` | Generated `.zip`/`.pdf` output structure verification | P2 |
| **Admin** | Dark Mode Token Overrides | Partially captured | `dark-mode-to-do-list.png` + `#191919` / `#f0efed` in `dark-theme-css-vars.json` | Full 770-token dark override map (`:root` returned light values) | P1 |
| **Admin** | Enterprise Admin (SAML SSO, SCIM, Audit Log, DLP) | Not applicable (for MVP) | Listed in `settings-upgrade-plan.png` (`missing-features.md`) | Paid Business/Enterprise tier required | Out of MVP |
| **AI** | Notion AI Chat, Inline Skills, Notetaker | Not captured (Out of MVP Core) | `notion-ai-chat.png`, `inline-formatting-toolbar.png` | Live AI generation / Notetaker audio pipeline (optional post-MVP layer) | Out of MVP |
