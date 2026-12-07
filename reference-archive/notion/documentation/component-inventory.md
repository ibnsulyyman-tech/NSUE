# Notion Component Inventory

Inventory of observed UI primitives and composite components from `https://app.notion.com/` DOM & computed styles.

---

## 1. Layout & Shell Components
| Component | Role / Selector | Dimensions & Visual Spec | States |
|---|---|---|---|
| **App Frame** | `.notion-app-inner` | `100vw × 100dvh`, flex row (`sidebar` + `frame`), themes: `.notion-light-theme` / `.notion-dark-theme` | Light, Dark, High-contrast |
| **Sidebar Dock** | `nav[aria-label="Sidebar"]` | Default `270px` wide (resizable), bg `#f9f8f7`, right inset shadow `1px #f0efed`, `font-size: 16px`, `color: #2c2c2b` | Expanded, Collapsed, Hover-peek, Customize-edit, Mobile drawer |
| **Topbar Header** | `header[role="banner"]` | Height `44px`, bg `#ffffff`, horizontal toolbar (`role="toolbar"`), contains sidebar toggle, breadcrumbs, Share, Copy link, Favorite, Actions `...` | Default, Narrow (truncated breadcrumbs), With announcement banner |
| **Page Editor Surface** | `main > [role="group"][aria-roledescription="editor"]` | Centered column `.notion-page-content` `width: 720px` (or `100%` in Full width), padding-top `8px`, bottom scroll spacer | Blank (templates bar), Populated, Locked, Side-peek compressed |
| **Side Peek Drawer** | `[role="region"][aria-label="Side Peek"]` | Right-docked overlay with left resize handle (`aria-valuenow="37"`), top navigation bar (`Close`, `Open in full page`, `Switch peek mode`, `Prev/Next`), embedded page editor | Open, Resized, Center peek, Full page |
| **Inbox Slide-Over** | `[role="region"][aria-label="Inbox"]` | Slide-over panel next to sidebar with resize handle, `Pin`, `Close`, `Filter notifications` | Closed, Unpinned, Pinned, Empty, Populated |

## 2. Navigation & Trigger Primitives
| Component | Visual Spec & Observed Dimensions | Variants / States |
|---|---|---|
| **Primary CTA Button** (`New`, `Publish`, `New meeting note`) | Bg `#2783de`, text `#f3f9fd`, height `28px`, padding `0 8px`, `font-size: 14px`, `font-weight: 500`, `border-radius: 6px` (or `6px 0 0 6px` when paired with dropdown chevron `24×28px`) | Default, Hover (`#0077d4`), Active (`#006bc7`), Disabled |
| **Ghost / Toolbar Button** (`Share`, `Copy link`, `Filter`, `Sort`) | Transparent bg, height `28px` (or `28×28px` icon button), padding `0 8px`, `border-radius: 6px`, `font-size: 14px`, color `#2c2c2b` | Default, Hover (`#37352f0f`), Active/Pressed (`#37352f29`), Focus ring |
| **Sidebar Tree Item** | Height `~30px`, `border-radius: 6px`, icon `18px` + truncated label, hover reveals `+` & `...` icon buttons (`20×20px`) | Default, Hover, Selected (`#00000008`), Expanded/Collapsed |
| **Sidebar Mode Tab** (`Home`, `Chat`, `Meetings`) | Pill tabs (`role="tab"`), active tab shows elevated pill fill & bold text | Unselected, Selected, Hover |
| **Database View Tab** | `height: 32px`, `padding: 0 10px`, pill/tab with leading `16px` view icon + label (`Table`, `Board`, `Gallery`, `Calendar`, `Timeline`, `List`, `To Do`, `Done`) | Selected pill, Unselected, Mobile collapsed dropdown pill (`To Do v`) |
| **Floating AI Button** | Fixed bottom-right circular FAB (`aria-label="ai"`), Notion AI face icon, elevation `--c-homScrButSha` | Idle, Hover, Dialog open |

## 3. Overlays, Menus & Modals
| Component | Structure & Behavior |
|---|---|
| **Search Modal** (`Search Notion`) | Split-pane modal: top search `combobox`, filter chip bar, vertical `listbox` with `Best matches`, right preview `complementary`, keyboard hint footer |
| **Slash Command Menu** (`/`) | Scrollable `listbox` (~`320px` wide) with section headers, `36px`–`44px` option rows (icon thumbnail + title + markdown hint + optional `New` badge), `Close menu esc` footer |
| **Inline Formatting Toolbar** | Multi-row floating bar (`Turn into` selector, `A` color picker, `B/I/U/S/Code/Math/Link/Clear`, `Comment`, `Emoji`, `Skills` AI list) |
| **Context / Action Menus** (`Actions ...`, `Sidebar ...`) | Modal `menu` or searchable `combobox + listbox` with `switch` toggles, nested `More` submenus (`>`) and `Last edited` / `word count` metadata footer |
| **View Settings & Properties Popover** | Stacked multi-screen drawer (`Back` button + title + `Close`) supporting drill-down between `View settings` -> `Layout` -> `Properties` -> `New property` |
| **Settings & Members Modal** | Two-pane large modal: left `Search settings` + grouped tab rail (`Account`, `Workspace`, `Features`, `Admin`, `Access & billing`), right scrollable form with switches, dropdowns, plan comparison matrix |
| **Export Modal** | Form dialog with dropdown selectors (`Export format`, `Database views`, `Page content`), boolean switches (`Include subpages`, `Create folders`), `Cancel` / `Export` actions |
| **Keyboard Shortcuts Drawer** | Right/centered modal with category jump pills (`Popular`, `Create & style`, `Edit & move`, `Markdown`, `Commands`, `more…`), `Search…`, and keycap badges |
| **Trash Modal** | Search input + 3 filter dropdowns (`Last edited by`, `In`, `Teamspaces`) + deleted item rows + 30-day retention footer |

## 4. Data Display & Editor Block Components
| Component | Observed Behavior / Appearance |
|---|---|
| **Page Title Block** | `.notion-page-block`, `40px` bold (`700`), `line-height: 48px` |
| **Heading Blocks (H1–H4)** | `30px` / `24px` / `20px` bold (`600`), `line-height: 1.3`, optional toggle triangle variant |
| **List & Task Blocks** | Bullet (`•`), Numbered (`1.`), To-do checkbox (blue `#2383e2` checked state + strikethrough), Toggle (`▼/▶` collapsible child container) |
| **Quote Block** | Left `3px` vertical bar + indented `16px` text (`padding: 8px`) |
| **Callout Block** | Rounded container with subtle tinted background/border, leading emoji/icon, and nested child blocks |
| **Code Block** | Rounded light gray surface (`#f7f6f3`), syntax highlighting, `13.6px` monospace, language selector, copy button, `Ctrl+Enter` exit |
| **Simple Table** | Bordered grid cells with Tab/Enter cell navigation, optional header row/column styling |
| **Database Views** | Table (sticky header, resizable columns, `+` Add property), Board (status columns + colored backgrounds + cards), Gallery (responsive card grid + `+ New page` card), Calendar (7-col month grid, `No date` pill, red today circle), Timeline (horizontal month/day Gantt strip + red today line), List (minimalist rows with right-aligned properties) |
| **Home Cards** | `Recently visited` rounded cards (`--c-homShaCarBas` / hover `--c-homShaCarHov`), `Learn` tutorial cards with progress checkboxes, `Featured templates` cards |
