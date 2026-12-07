# Notion Web Application Map

**Primary Reference:** `https://app.notion.com/`  
**Secondary Reference:** `https://www.notion.so/help`  
**Observed Shell:** Single-Page Application (SPA) with left collapsible navigation sidebar (`270px` default), `44px` topbar (`header[role="banner"]`), main content viewport (`main`), modal/popover portal layer (`.notion-overlay-container`), and floating Notion AI button (`bottom-right`).

---

## 1. Workspace Home (`/p/894b40d39e0e4660935270173017af2f` / `/home`)
- **Location:** Main viewport when clicking **Home** or navigating to `https://app.notion.com/home`.
- **How Opened:** Click `Home` tab in sidebar rail, or open default start page if set to Home.
- **Visual Appearance:** Centered scrollable column featuring time-of-day greeting (`"Good afternoon"`), **Recently visited** horizontal card strip (with page icon, title, author avatar, edited date, plus a `+ New page` card), **Learn** tutorial cards with completion checkboxes & duration tags (`5m read`, `3m watch`), **Upcoming events** calendar widget, and **Featured templates** cards (`Life Wiki`, `Journal`, `To-do List`, `Simple Budget`, `Travel planner`, `Personal Mood Board`).
- **Available Actions:** Open recent pages, create new page, open learning guides, connect Notion Calendar, launch featured templates, configure Home via top-right `...` menu (`Change default start page`, `Show/hide widgets`, `Learn about Home`).
- **States:** Populated with recent pages & sample events, banner alert for new sidebar redesign opt-in, empty calendar state (`Connect Notion Calendar`).
- **Connections:** Links directly to Pages, Databases, Meetings/Calendar, and Template Gallery.
- **Screenshots:** [home-desktop-1440x900.png](../screenshots/workspace/home-desktop-1440x900.png), [home-fullpage-1440x900.png](../screenshots/workspace/home-fullpage-1440x900.png), [home-options-menu.png](../screenshots/menus/home-options-menu.png).

## 2. Main Sidebar (`nav[aria-label="Sidebar"]`)
- **Location:** Fixed left dock (`width: 270px`, `background: #f9f8f7`, right inset divider `1px` `#f0efed`), resizable via vertical separator (`aria-label="Resize with left and right arrow keys"`).
- **How Opened:** Persistent on desktop (`1440x900`, `1280x800`); toggled via `Ctrl+\` or top-left `Close sidebar` / `Lock sidebar open` button (`≡` hamburger on mobile/tablet when collapsed).
- **Visual Appearance:**
  - Header controls: `Close sidebar`, `Inbox`, `New page` compose icon.
  - Global trigger: `Search or ask` pill (`Ctrl+K` hint badge).
  - Mode rail tabs: **Home**, **Chat**, **Meetings**.
  - Quick actions: `New page`, `New chat`, `Library` (each with hover shortcut `...` menu).
  - Collapsible tree sections: `Upcoming events`, `Shared` (`+ Start collaborating`), `Private` (expandable page tree), optional `Favorites` and `Recents` (configurable via `Customize sidebar`).
  - Footer: `Customize sidebar`, `Set up your Notetaker` checklist card, Workspace Switcher (`🏠 Workspace`), Help (`?` with red `New` badge), and More Apps grid (`Library, Trash, more…`).
- **States:** Expanded (`270px`), Collapsed (hidden; hover edge peek or `Lock sidebar open`), Customize mode (`Add tab`, `Add shortcut`, `Add section`, `Done`), Item hover (reveals `Open` triangle, `+ Add a page inside`, `... Delete, duplicate, and more`).
- **Screenshots:** [sidebar-home-tab-default.png](../screenshots/sidebar/sidebar-home-tab-default.png), [sidebar-chat-tab.png](../screenshots/sidebar/sidebar-chat-tab.png), [sidebar-collapsed.png](../screenshots/sidebar/sidebar-collapsed.png), [sidebar-customize-mode.png](../screenshots/sidebar/sidebar-customize-mode.png), [sidebar-item-hover.png](../screenshots/sidebar/sidebar-item-hover.png).

## 3. Workspace Switcher
- **Location:** Bottom-left footer of Sidebar (`🏠 Workspace Name`).
- **How Opened:** Click workspace selector button in sidebar footer.
- **Visual Appearance:** Modal popover (`role="dialog"`) showing workspace icon + name, plan & member count (`Free Plan · 1 member`), quick action buttons (`Upgrade`, `Settings`, `Invite members`), account section with `+ Add account` and `Account options` (`...`), workspace list (`menuitem`), and `Log out` footer button.
- **Available Actions:** Switch workspaces, create/join workspace (`New workspace`), open Settings (`Settings`), invite members, add/switch accounts, log out.
- **Screenshots:** [workspace-switcher-open.png](../screenshots/menus/workspace-switcher-open.png), [workspace-switcher-account-options.png](../screenshots/menus/workspace-switcher-account-options.png).

## 4. Search (`Search Notion` Modal)
- **Location:** Centered overlay dialog (`role="dialog" aria-label="Search Notion"`).
- **How Opened:** Click `Search or ask` in sidebar or press `Ctrl+K` / `Ctrl+P`.
- **Visual Appearance:** Split-pane modal with top search/ask input (`combobox`), filter pill bar (`Title only`, `Created by`, `In`, `Filter` -> `Date`, plus `Hide filters` & `Hide highlight pane` toggles), left scrollable results listbox (`Best matches` with breadcrumb & timestamp), right live preview pane (`complementary`), and bottom keyboard hints (`Ctrl+Enter Open in new tab`, helpful feedback thumbs, `Search settings`).
- **States:** Default (recent pages), Active query (`Best matches` + highlighted preview), Empty state (`No results` + `"Some results may be in your deleted pages."` + `"Search deleted pages"` link), Filter menu open.
- **Screenshots:** [search-modal-default.png](../screenshots/modals/search-modal-default.png), [search-modal-query.png](../screenshots/modals/search-modal-query.png), [search-modal-empty-with-filter.png](../screenshots/modals/search-modal-empty-with-filter.png).

## 5. Favorites
- **Location:** Library tab (`https://app.notion.com/library/favorites`) and optional Sidebar section (`Favorites` in Customize sidebar); toggled from page topbar Star icon (`Favorite`) or sidebar `...` context menu (`Add to Favorites`).
- **Available Actions:** Star/unstar pages, filter/sort inside Library > Favorites.
- **Screenshots:** [library-favorites-empty.png](../screenshots/workspace/library-favorites-empty.png).

## 6. Recents
- **Location:** Workspace Home (`Recently visited` cards), Library > `Recents` (`/library/recents`), and Search modal default list.
- **Available Actions:** Filter, Search, Settings, New page, open recent page.
- **Screenshots:** [library-recents.png](../screenshots/workspace/library-recents.png).

## 7. Private Pages
- **Location:** Sidebar `Private` collapsible tree and Library > `Private` (`/library/private`).
- **Available Actions:** Expand/collapse nested pages, hover to add sub-page (`+`), open page context menu (`Add to Favorites`, `Copy link`, `Duplicate Ctrl+D`, `Rename Ctrl+Shift+R`, `Move to Ctrl+Shift+P`, `Move to Trash`, `Turn into wiki`, `Open in new tab Ctrl+Shift+Enter`, `Open in side peek Alt+Click`).
- **Screenshots:** [library-private.png](../screenshots/workspace/library-private.png), [sidebar-page-context-menu.png](../screenshots/menus/sidebar-page-context-menu.png).

## 8. Shared Pages
- **Location:** Sidebar `Shared` section and Library > `Shared` tab.
- **States:** Empty state displays `+ Start collaborating` button; populated state lists pages shared directly with specific workspace members or guests.

## 9. Nested Pages
- **Location:** Sidebar `Private` / `Shared` tree (`role="treeitem"` with expandable disclosure triangle) and inline `/page` blocks inside parent pages; reflected in topbar breadcrumbs (`Parent / Child`).
- **Behavior:** Clicking the disclosure triangle toggles child tree items without navigating; clicking `+` on hover creates a nested child page.

## 10. Page Editor
- **Location:** Main viewport (`main > [role="group"][aria-roledescription="editor"]`) when any page is open (`/p/<slug>-<id>`).
- **Visual Appearance:** Optional cover banner, optional 78×78 page icon, hover action row (`Add icon`, `Add cover`, `Add comment`), `40px` bold page title, centered `720px` content column (default width; expandable via `Full width`), right-edge floating Table of Contents minimap ticks, and bottom quick-start buttons on blank pages (`Start transcribing`, `Ask AI`, `Database`, `Form`, `Templates`).
- **Screenshots:** [welcome-to-notion-page.png](../screenshots/editor/welcome-to-notion-page.png), [blank-page-empty-state.png](../screenshots/editor/blank-page-empty-state.png), [inline-formatting-toolbar.png](../screenshots/editor/inline-formatting-toolbar.png).

## 11. Block Insertion Menu & 12. Slash Commands (`/`)
- **Location:** Floating listbox (`role="listbox"`) anchored to caret when typing `/` or clicking `+` gutter button.
- **Contents:** 165 observed options across **Suggested**, **Basic blocks** (`Text`, `Heading 1–4`, `Bulleted list`, `Numbered list`, `To-do list`, `Toggle list`, `Page`, `Callout`, `Quote`, `Table`, `Divider`, `Link to page`), **Media** (`Image`, `Video`, `Audio`, `Code`, `File`, `Web bookmark`), **Database** (11 layouts + 5 chart types + Inline/Full page + Linked view), **Advanced** (`Table of contents`, `Block equation`, `Button`, `Breadcrumb`, `Tabs`, `Synced block`, `Toggle heading 1–4`, `2–5 columns`, `Code - Mermaid`, `AI Block`), **Inline**, **Embeds** (40+ third-party integrations + HTML), **Import**, **Turn into**, **Actions**, and **Colors** (10 text + 10 background).
- **Screenshots:** [slash-command-menu-open.png](../screenshots/editor/slash-command-menu-open.png).

## 13–16. Databases, Views, Properties, Filters & Sorting
- **Location:** Full-page database (`/p/<db>`) or inline block inside a page.
- **Creation:** `/table view`, `/database - inline`, `/database - full page`, or blank page `Database` button -> opens `New database` modal (AI prompt, `New empty data source`, `Import CSV`, templates like `Tasks Tracker`, `Projects`, `Document Hub`, `Meeting Notes`, `Link to existing data source`).
- **Views:** `Table`, `Board`, `Gallery`, `List`, `Calendar`, `Timeline`, `Chart`, `Feed`, `Map`, `Dashboard`, `Form`.
- **Toolbar:** View tabs + `+` (`Add view`), `Filter`, `Sort`, `Automations`, `AI Autofill`, `Search`, `View settings` slider icon, split `New` primary blue button (`#2783de`).
- **Screenshots:** [new-database-modal.png](../screenshots/databases/new-database-modal.png), [database-view-settings-menu.png](../screenshots/databases/database-view-settings-menu.png), [database-layout-picker.png](../screenshots/databases/database-layout-picker.png), [database-property-types.png](../screenshots/databases/database-property-types.png), [database-filter-menu.png](../screenshots/databases/database-filter-menu.png), [database-sort-menu.png](../screenshots/databases/database-sort-menu.png).

## 17. Page Sharing & Publishing
- **Location:** Topbar `Share` button (`header` right).
- **Tabs:**
  - **Share:** Email/group invite textbox + `Invite` button, member access list (`Full access` / `Can edit` / `Can comment` / `Can view`), `General access` (`Only people invited` / `Anyone with link`), `Advanced` settings, `Copy link`.
  - **Publish:** `Publish to web` preview card + `Publish` button to create a public Notion Site.
- **Screenshots:** [page-share-popover.png](../screenshots/collaboration/page-share-popover.png), [page-publish-popover.png](../screenshots/collaboration/page-publish-popover.png).

## 18. Comments & Discussions
- **Location:** Page header `Add comment` hover button, inline text selection toolbar `Comment` (`Ctrl+Shift+M`), and database record `Discussions` block (`Open discussions`).
- **Settings:** Toggleable per page via `Actions -> Appearance & layout -> Page discussions / Inline comments`.

## 19. Notifications (`Inbox`)
- **Location:** Top-left Sidebar `Inbox` button -> opens slide-out `Inbox` drawer (`Pin`, `Close`, `Filter notifications`, resizable edge).
- **Filter Options:** Radio group (`Unread & read`, `Unread`, `Archived`, `All workspace updates`) + category checkboxes (`Access`, `Discussions`, `Mentions`, `Automations & runs`, `Updates`, `Workspace`).
- **Screenshots:** [inbox-open-empty.png](../screenshots/collaboration/inbox-open-empty.png), [inbox-filter-menu.png](../screenshots/collaboration/inbox-filter-menu.png).

## 20. Page History (`Version history`)
- **Location:** Topbar `Actions (...) -> Version history`.
- **Visual Appearance:** Full-screen modal (`dialog "Version history"`) with right timeline panel (`Group by 1m`, entry listbox, `Close timeline`) and main preview area (`Select a version to preview.`, `Close version history`).
- **Screenshots:** [page-version-history.png](../screenshots/collaboration/page-version-history.png).

## 21–24. Settings & Preferences (`Settings & members` Modal)
- **Location:** Workspace Switcher -> `Settings` or `Ctrl+,`.
- **Sections:**
  - **Account:** Profile, `Preferences` (Theme: System/Light/Dark; High contrast; Input options; Language; Number format; Text direction; Start week on Monday; Date format; Timezone; Desktop app; Open on start; Privacy; Notion AI follow-ups), `Notifications` (Live meeting activity, Slack/Discord/Teams, Email digests), `Mail & Calendar`.
  - **Workspace:** `General` (Name, Icon, Custom landing page, Email digests, Sidebar apps, Allowed email domains, Export workspace/members, Analytics, People directory/hover cards, Danger zone Delete workspace, Workspace ID), `People`, `Sidebar`, `Import`.
  - **Features:** `Notion AI`, `Meeting notes`, `Connections` (Browse Connections / Manage / Category & Type filters), `Notion MCP`, `Public pages`, `Emoji`, `Developer`.
  - **Admin / Billing:** `Teamspaces`, `Upgrade plan` (Free `$0`, Plus `$10/$12`, Business `$20/$24`, Enterprise `$28/$35`).
- **Screenshots:** [settings-preferences.png](../screenshots/settings/settings-preferences.png), [settings-notifications.png](../screenshots/settings/settings-notifications.png), [settings-workspace-general.png](../screenshots/settings/settings-workspace-general.png), [settings-connections.png](../screenshots/settings/settings-connections.png), [settings-upgrade-plan.png](../screenshots/settings/settings-upgrade-plan.png), [dark-mode-to-do-list.png](../screenshots/settings/dark-mode-to-do-list.png).

## 25. Import & Export
- **Import:** Accessible via `Settings -> Import` (`Discover` / `Completed` tabs; File-based: `CSV`, `PDF`, `Text & Markdown`, `HTML`, `Word`; Third-party: `Asana`, `Confluence`, `Trello`, `Workflowy`, `Evernote`, `Granola`, `Monday.com`, `Quip`, `Google Docs`) and `Actions -> More -> Import`.
- **Export:** Accessible via `Actions -> More -> Export` (`Export format`: `PDF`, `HTML`, `Markdown & CSV`; `Database views`: `Current view`; `Page content`: `Everything`; `Include subpages`; `Create folders for subpages`) and `Settings -> General -> Workspace content Export`.
- **Screenshots:** [settings-import.png](../screenshots/settings/settings-import.png), [export-modal.png](../screenshots/modals/export-modal.png), [export-format-dropdown.png](../screenshots/modals/export-format-dropdown.png).

## 26. Trash
- **Location:** Sidebar footer `Library, Trash, more…` -> `Trash`.
- **Visual Appearance:** Modal popover with `Search pages in Trash` textbox, filter dropdowns (`Last edited by`, `In`, `Teamspaces`), page list with Restore / Delete permanently actions, and retention footer (`"Once a page has been in Trash for 30 days, it will be automatically deleted"`).
- **Screenshots:** [trash-modal.png](../screenshots/modals/trash-modal.png).

## 27. Other Accessible Areas (AI Chat, Meetings, Library, Help & Shortcuts)
- **Notion AI Chat (`/ai`):** Dedicated prompt workspace with `Open personalization settings`, `Add files and options`, `Choose approval mode`, `Choose AI model`, and quick chips (`Slides`, `Spreadsheets`, `Research`, `Visualize`), plus floating `ai` button on every page. ([notion-ai-chat.png](../screenshots/workspace/notion-ai-chat.png))
- **Meetings (`/meet`):** `Upcoming events` calendar sync + `Meeting notes` list with Filter, Search, Settings, `New meeting note`, and Notetaker setup checklist. ([01-meetings-desktop-1440x900.png](../screenshots/workspace/01-meetings-desktop-1440x900.png))
- **Library (`/library/*`):** Unified browser across 6 tabs: `Recents`, `Favorites`, `Shared`, `Private`, `Meeting notes`, `Skills`. ([library-recents.png](../screenshots/workspace/library-recents.png))
- **Help & Keyboard Shortcuts (`Ctrl+Alt+/`):** `?` button menu (`Documentation`, `Get support`, `More -> Keyboard shortcuts`, `Terms & privacy`, `Status`, `Local backups`, `Clear page cache`, releases). ([keyboard-shortcuts-modal.png](../screenshots/modals/keyboard-shortcuts-modal.png))
