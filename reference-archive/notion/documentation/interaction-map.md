# Notion Interaction Map

Detailed state-transition specification for every major interactive component observed in `https://app.notion.com/`.

---

## 1. Collapsible & Resizable Sidebar
- **Initial State:** Docked open (`270px` wide) on Desktop (`1440×900`, `1280×800`).
- **User Action:** Click `Close sidebar` button or press `Ctrl+\`; drag vertical resize separator (`role="separator"`); hover left viewport edge when collapsed.
- **Resulting State:** Collapses smoothly (`width: 0`), main content expands to full width, topbar reveals `Lock sidebar open` button (`≡` on small viewports). Hovering left edge peeks sidebar as floating overlay. Dragging separator resizes width dynamically.
- **Keyboard Shortcuts:** `Ctrl+\` (toggle), Left/Right arrows on focused separator.
- **Related Components:** Topbar (`header`), Main viewport (`main`), Customize sidebar mode.

## 2. Sidebar Page Item & Context Menu
- **Initial State:** Page title + icon displayed in `Private` or `Shared` tree (`role="treeitem"`).
- **User Action:** Hover row -> reveals disclosure arrow (`Open`), `+` (`Add a page inside`), and `...` (`Delete, duplicate, and more…`). Click `...` or right-click row.
- **Resulting State:** Opens modal menu (`role="menu"`) with last-edited metadata footer.
- **Available Options:** `Add to Favorites`, `Copy link`, `Duplicate` (`Ctrl+D`), `Rename` (`Ctrl+Shift+R`), `Move to` (`Ctrl+Shift+P`), `Move to Trash`, `Turn into wiki`, `Open in new tab` (`Ctrl+Shift+Enter`), `Open in side peek` (`Alt+Click`).
- **Empty State:** `Shared` shows `+ Start collaborating` when empty.

## 3. Customize Sidebar Mode
- **Initial State:** Standard sidebar navigation tree.
- **User Action:** Click `Customize sidebar`.
- **Resulting State:** Sidebar enters inline edit mode: shows `Add tab` (`Search presets…`, `Blank tab`), `Add shortcut`, `Add section`, per-item `Remove from sidebar` & `Open menu` controls (including hidden sections like `Recents`, `Favorites`), and `Done` button.
- **Available Options:** Reorder, show/hide sections, add custom tabs or shortcuts.

## 4. Global Search Modal (`Search Notion`)
- **Initial State:** Closed.
- **User Action:** Press `Ctrl+K` / `Ctrl+P` or click `Search or ask`.
- **Resulting State:** Centered modal opens with focused combobox, recent pages list, and right-hand preview pane (`complementary`). Typing filters results under `Best matches`.
- **Available Options:** `Title only` toggle, `Created by`, `In`, `Filter -> Date`, `Hide highlight pane`, `Hide filters`, `Search settings`, thumbs feedback.
- **Keyboard Shortcuts:** `Ctrl+K` / `Ctrl+P` (open), `ArrowUp/Down` (navigate list & update preview), `Enter` (open page), `Ctrl+Enter` (open in new tab), `Escape` (close).
- **Empty State:** Displays `"No results"`, `"Some results may be in your deleted pages."`, and `"Search deleted pages"` action.

## 5. Inbox Slide-Over Panel
- **Initial State:** Closed.
- **User Action:** Click `Inbox` in sidebar header.
- **Resulting State:** Opens slide-over panel (`region "Inbox"`) anchored beside sidebar, resizable via vertical separator.
- **Available Options:** `Pin` (docks panel), `Close`, `Filter notifications` popover: radio (`Unread & read`, `Unread`, `Archived`, `All workspace updates`) + checkboxes (`Access`, `Discussions`, `Mentions`, `Automations & runs`, `Updates`, `Workspace`).
- **Empty State:** Displays `"You’re all caught up"`.

## 6. Workspace Switcher & Account Options
- **Initial State:** Compact button showing workspace emoji + truncated name.
- **User Action:** Click workspace button -> click `Account options` (`...`).
- **Resulting State:** Opens workspace modal with plan badge, `Upgrade`, `Settings`, `Invite members`, `Add account`, workspace menu (`New workspace`), and `Log out`. Clicking `Account options` opens secondary popover (`Join or create workspace`, `Log out`).
- **Keyboard Shortcuts:** `Ctrl+,` opens Settings directly.

## 7. Slash Command Menu (`/`)
- **Initial State:** Caret inside empty or active text block.
- **User Action:** Type `/` (optionally followed by filter characters, e.g., `/table`, `/callout`).
- **Resulting State:** Editor `group` gains `role="combobox"` `aria-expanded="true"`; floating `role="listbox"` opens with 165 filterable options across Suggested, Basic, Media, Database, Advanced, Inline, Embeds, Import, Turn into, Actions, Colors.
- **Keyboard Shortcuts:** `ArrowUp/Down` (highlight option), `Enter` (insert/execute), `Escape` (close menu keeping `/` text).

## 8. Inline Formatting Toolbar
- **Initial State:** Caret active without selection.
- **User Action:** Select text range via mouse drag or `Shift+Arrow`.
- **Resulting State:** Floating toolbar popover appears above selection.
- **Available Options:** `Turn into` block type dropdown, Text/Background Color (`A`), Bold (`Ctrl+B`), Italic (`Ctrl+I`), Underline (`Ctrl+U`), Strikethrough (`Ctrl+Shift+X`), Inline Code (`Ctrl+E`), Inline Equation (`Ctrl+Shift+E`), Link (`Ctrl+K`), Clear format (`Ctrl+Alt+\`), Comment (`Ctrl+Shift+M`), Emoji reaction, AI Skills (`Improve writing`, `Proofread`, `Explain`, `Reformat`, `Edit with AI`).

## 9. Page Actions (`...`) & Appearance Menu
- **Initial State:** Closed `Actions` button in topbar.
- **User Action:** Click `...` (`Actions`) -> hover/click `Appearance & layout` or `More`.
- **Resulting State:** Searchable action palette (`Search actions…`) with 13 primary items + footer (`Last edited` author, timestamp, word count).
- **Available Options:** `Copy link` (`Ctrl+Alt+L`), `Copy page contents`, `Duplicate` (`Ctrl+D`), `Move to` (`Ctrl+Shift+P`), `Version history`, `Updates & analytics`, `Appearance & layout` (Default/Serif/Mono, Small text, Full width, Table of contents, Page discussions, Inline comments), `Use with AI`, `Suggest edits`, `Notify me`, `Lock page`, `Move to Trash`, `More` (`Translate`, `Import`, `Export`, `Turn into wiki`, `Connections`, `Open in Windows app`).

## 10. Share & Publish Popover
- **Initial State:** `Share` button in topbar.
- **User Action:** Click `Share` -> switch between `Share` and `Publish` tabs.
- **Resulting State:** Modal dialog with invite email/group input, member access dropdown (`Full access` / `Can edit` / `Can comment` / `Can view`), `General access` selector (`Only people invited`), `Advanced` permissions, and `Copy link`. `Publish` tab shows Notion Site live preview and `Publish` CTA.

## 11. Database Toolbar, View Settings & Record Peek
- **Initial State:** Database rendered in active view (`Table`, `Board`, `Gallery`, `Calendar`, `List`, `Timeline`, etc.).
- **User Actions & Resulting States:**
  - Click `+` (`Add view`) -> opens 12-tile layout grid (`Table`, `Board`, `Gallery`, `List`, `Chart`, `Dashboard`, `Timeline`, `Feed`, `Map`, `Calendar`, `Form`, `New data source`).
  - Click `Settings` (sliders icon) -> opens `View settings` (`View name`, `Layout`, `Property visibility`, `Filter`, `Sort`, `Group`, `Conditional color`, `Copy link to view`, `Data source settings`).
  - Click `Filter` / `Sort` -> opens searchable property picker (`combobox` + `Add advanced filter`).
  - Click `New` -> creates row & opens in configured peek mode (`Side peek` `?p=<id>&pm=s` or `Center peek` or `Full page`).
  - Inside Side Peek -> shows resize separator, `Close`, `Open in full page`, `Switch peek mode`, `Previous page` / `Next page` arrows, editable properties, `Discussions`, and full nested page editor.
- **Empty States:** `No date (N)` counter pill on Calendar & Timeline views; empty group columns (`0` count + `+ New page`) on Board view.

## 12. Settings & Members Modal (`Ctrl+,`)
- **Initial State:** Closed.
- **User Action:** Press `Ctrl+,` or click `Settings` in Workspace Switcher.
- **Resulting State:** Large two-column modal (`Search settings` input + categorized vertical tabs on left, scrollable settings panel on right).
- **Keyboard Shortcuts:** `Ctrl+,` (open), `Escape` (close), `Ctrl+Shift+L` (toggle Dark Mode globally).

## 13. Trash Modal
- **Initial State:** Closed.
- **User Action:** Sidebar `Library, Trash, more…` -> `Trash`.
- **Resulting State:** Popover with `Search pages in Trash`, filters (`Last edited by`, `In`, `Teamspaces`), list of deleted pages with Restore & Permanent Delete buttons, and 30-day auto-delete notice.
