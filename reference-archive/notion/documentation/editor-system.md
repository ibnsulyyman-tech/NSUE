# Notion Editor System Deep-Dive

Observable architecture and behavior of Notion's block-based editor recorded from `https://app.notion.com/` and cross-referenced with `https://www.notion.so/help`.

---

## 1. Document & Block Model
- Notion is **not** a monolithic `contenteditable` HTML textarea. Every line/component inside `.notion-page-content` is a distinct typed **Block** node (`[data-block-id]`) with its own `type` (`page`, `text`, `header`, `sub_header`, `sub_sub_header`, `bulleted_list`, `numbered_list`, `to_do`, `toggle`, `quote`, `divider`, `callout`, `code`, `table`, `column_list`, `synced_block`, `equation`, `collection_view`, etc.), properties, format metadata (color, background, icon), and ordered `content` array of child block IDs.
- **Page Header Area:** `.notion-page-block` (`40px` bold title) sits above `.notion-page-content` (`720px` default width), flanked by hoverable page controls (`Add icon`, `Add cover`, `Add comment`).
- **Right-Edge Minimap:** Pages with heading blocks render a subtle floating Table of Contents tick rail along the right viewport margin.

## 2. Text Editing, Selection & Inline Formatting
- **Rich Text Runs:** Each text-bearing block stores segmented text runs with inline annotations (`bold`, `italic`, `underline`, `strikethrough`, `code`, `equation`, `color`, `link`, `mention`, `comment`).
- **Two-Stage Selection (`Esc` & `Ctrl+A`):**
  1. First `Ctrl+A` selects all text inside the active block; second `Ctrl+A` expands selection to all blocks on the page.
  2. `Esc` while editing clears the text caret and selects the enclosing **block container** (allowing whole-block operations: `Ctrl+D`, `Backspace`, `Ctrl+Shift+Up/Down`, `Ctrl+/`).
- **Inline Formatting Toolbar:** Selecting text triggers a floating multi-row popover (`Turn into`, `Color`, `B`, `I`, `U`, `S`, `Code`, `Equation`, `Link`, `Clear format`, `Comment`, `Emoji`, and `Skills` AI actions).
- **Soft vs Hard Break:** `Enter` splits the block into a new sibling block (inheriting list type if inside a list; pressing `Enter` on an empty list item exits the list to a plain `text` block). `Shift+Enter` inserts a soft newline (`\n`) inside the same block. Inside a Code block, `Enter` adds a newline and `Ctrl+Enter` exits to a block below.

## 3. Block Insertion, Movement, Duplication & Deletion
- **Insertion:**
  - Press `Enter` at the end of any block to create a new block below.
  - Type `/` to open the 165-item **Slash Command Menu** (`role="listbox"` with live prefix filtering).
  - Type Markdown triggers at block start (`# `, `## `, `### `, `#### `, `- `, `1. `, `[] `, `> `, `" `, `---`, ```` ``` ````).
  - Hover left gutter of any block to reveal `+` (insert below) and `⋮⋮` (drag handle / block menu).
- **Nesting & Indentation:** `Tab` indents a block as a child of the preceding block (list items, toggles, to-dos, callouts); `Shift+Tab` outdents one level.
- **Movement & Drag-and-Drop:**
  - Keyboard: `Ctrl+Shift+Up` / `Ctrl+Shift+Down` swaps selected block(s) vertically.
  - Pointer: Dragging `⋮⋮` shows horizontal blue drop indicators (reorder) or vertical left/right blue drop bars (automatically creating `column_list` multi-column layouts up to 5 columns).
- **Duplication & Deletion:** `Ctrl+D` duplicates selected block(s) immediately below; `Backspace` at start of empty block removes it (or converts heading/list back to plain text first); `Delete`/`Backspace` on block selection deletes all selected blocks.

## 4. Complete Slash Command & Block Catalog (165 Live Options Observed)
Extracted from the live Slash Command listbox (`screenshots/editor/slash-command-menu-open.png`):
- **Suggested:** `Notetaker`, `HTML · Embeds` (`New`)
- **Basic Blocks:** `Text`, `Heading 1` (`#`), `Heading 2` (`##`), `Heading 3` (`###`), `Heading 4` (`####`), `Bulleted list` (`-`), `Numbered list` (`1.`), `To-do list` (`[]`), `Toggle list` (`>`), `Page`, `Callout`, `Quote` (`"`), `Table` (simple table), `Divider` (`---`), `Link to page`
- **Media:** `Image`, `Video`, `Audio`, `Code` (```` ``` ````), `File`, `Web bookmark`
- **Database & Charts:** `Table view`, `Board view`, `Gallery view`, `List view`, `Feed view`, `Dashboard view`, `Calendar view`, `Timeline view`, `Map view`, `Vertical bar chart`, `Horizontal bar chart`, `Line chart`, `Donut chart`, `Number chart`, `Form`, `Database - Inline`, `Database - Full page`, `Linked view of data source`
- **Advanced:** `Table of contents`, `Block equation`, `Button`, `Breadcrumb`, `Tabs` (`New`), `Synced block`, `Toggle heading 1/2/3/4`, `2/3/4/5 columns`, `Code - Mermaid`, `AI Block`
- **Inline Triggers:** `Mention a person` (`@`), `Mention a page or data source` (`@` / `[[`), `Date or reminder` (`@date` / `@remind`), `Emoji` (`/emoji`), `Inline equation`
- **Embeds & Integrations (40+):** `Embed`, `HTML`, `Google Drive`, `Tweet`, `GitHub Gist`, `Google Maps`, `Figma`, `Abstract`, `Invision`, `Mixpanel`, `Framer`, `Whimsical`, `Miro`, `Sketch`, `Excalidraw`, `PDF`, `Loom`, `Typeform`, `CodePen`, `Replit`, `Hex`, `Deepnote`, `Trello`, `Slack`, `Pitch`, `OneDrive`, `Dropbox`, `Amplitude`, `Claap`, `Box`, `Linear`, `Lucidchart`, `Lucidspark`, `Eraser`, `ClickUp`, `Plus`, `Dovetail`, `Streak Share`, `Shortcut`, `SendOwl`, `Zendesk`, `Discord`, `PagerDuty`, `Asana`, `GitLab`, `Zoom`, `Adobe XD`, `Jira`, `GitHub`
- **Import Triggers:** `CSV`, `Text and Markdown`, `Confluence`, `Google Docs`, `Dropbox Paper`, `Evernote`, `Workflowy`, `Word`, `Monday`, `Quip`, `ZIP`
- **Turn Into & Block Actions:** `Heading 1–4`, `Bulleted/Numbered/To-do/Toggle list`, `Code`, `Quote`, `Toggle heading 1–4`, `Page in`, `Copy link to block` (`Alt+Shift+L`), `Duplicate` (`Ctrl+D`), `Move to` (`Ctrl+Shift+P`), `Delete` (`Del`), `Ask AI` (`Ctrl+J`), plus 10 Text Colors and 10 Background Colors.

## 5. Clipboard, Paste & Link Handling
- **URL Paste on Selection:** Selecting text and pressing `Ctrl+V` with a URL wraps the selection as a hyperlink rather than overwriting the text.
- **Plain URL Paste:** Pasting a standalone URL offers conversion to `Dismiss` (URL text), `Create bookmark`, or `Create embed` (e.g., Figma, YouTube, Loom, GitHub Gist).
- **Rich Paste:** Pasting Markdown or HTML converts headings, lists, code blocks, and tables into native Notion block trees.
- **Internal Links:** `[[page` or `+page` creates/links sub-pages or cross-page mentions with live title & icon sync.
- **Undo / Redo:** Operation-log based (`Ctrl+Z` / `Ctrl+Shift+Z` or `Ctrl+Y`), reversing block splits, transforms, property edits, and deletions atomically.
