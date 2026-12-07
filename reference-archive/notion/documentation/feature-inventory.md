# Notion Feature Inventory

Complete inventory of features observed across `https://app.notion.com/` (Free Plan, single-member workspace) cross-referenced with `https://www.notion.so/help`.

---

## 1. Workspace Shell & Navigation
| Feature | Location / Entry | Observed Status | Notes |
|---|---|---|---|
| Workspace Home | Sidebar `Home` / `/home` | Available | Greeting, Recently visited, Learn, Upcoming events, Featured templates |
| Collapsible & Resizable Sidebar | Left rail (`270px` default) | Available | `Ctrl+\` toggle, drag-resize separator, hover peek when collapsed |
| Sidebar Mode Tabs | `Home`, `Chat`, `Meetings` | Available | Switches sidebar tree & quick actions |
| Customize Sidebar | Sidebar `Customize sidebar` | Available | Toggle `Recents`, `Favorites`, `Shared`, `Private`, `Upcoming events`; add tabs/shortcuts/sections |
| Workspace Switcher | Sidebar footer workspace button | Available | Switch workspaces, New workspace, Add account, Settings, Upgrade, Log out |
| Library Hub | Sidebar `Library` / `/library/*` | Available | 6 tabs: Recents, Favorites, Shared, Private, Meeting notes, Skills |
| Page Breadcrumbs & Topbar | `header[role="banner"]` | Available | Breadcrumb trail, Private/Shared badge, Share, Copy link, Favorite star, Actions `...` |
| Side Peek / Center Peek / Full Page | Database items & `Alt+Click` | Available | URL params `?p=<id>&pm=s` (side) or center/full |

## 2. Search & Discovery
| Feature | Location / Entry | Observed Status | Notes |
|---|---|---|---|
| Global Search Modal | `Ctrl+K` / `Ctrl+P` / Sidebar | Available | Real-time results, right highlight preview pane, `Ctrl+Enter` new tab |
| Search Filters | Search modal toolbar | Available | `Title only`, `Created by`, `In`, `Date` filter, toggleable filter bar & preview pane |
| Find in Current Page | `Ctrl+F` | Available | In-page text search |
| Search Deleted Pages | Search empty state / Trash | Available | Dedicated Trash search + `Last edited by`, `In`, `Teamspaces` filters |

## 3. Page Editor & Content Blocks
| Category | Features Observed |
|---|---|
| **Page Styling** | Default / Serif (`Lyon-Text`) / Mono (`iawriter-mono`) fonts, Small text toggle, Full width toggle, Lock page, Page icon, Page cover, Page discussions toggle, Inline comments, Table of contents minimap |
| **Basic Blocks** | Text, Heading 1–4, Bulleted list, Numbered list, To-do list, Toggle list, Toggle heading 1–4, Page, Link to page, Callout, Quote, Divider, Simple Table |
| **Layout & Advanced** | 2–5 Columns, Tabs (`New`), Synced block, Table of contents, Breadcrumb, Block equation (KaTeX), Button, AI Block |
| **Media & Code** | Image, Video, Audio, File upload, Web bookmark, Code block (syntax highlighted), Code - Mermaid |
| **Inline Elements** | `@person`, `@page`, `@date`, `@remind`, `[[` page link, `+` sub-page create, Inline equation, Emoji picker, Inline code, Links |
| **Text Formatting** | Bold, Italic, Underline, Strikethrough, Inline Code, Inline Equation, Text Color (10), Highlight/Background Color (10), Clear format |
| **Slash Menu & Markdown** | 165 slash menu options, `#`/`##`/`###`/`####`, `-`/`*`/`•`, `1.`, `[]`, `>`, `"`, `---`, ```` ``` ````, `**`, `*`, `` ` ``, `~` |

## 4. Databases
| Category | Features Observed |
|---|---|
| **11 View Layouts** | Table, Board, Timeline, Calendar, List, Gallery, Chart (5 subtypes), Feed, Map, Dashboard, Form |
| **29 Property Types** | Text, Number, Select, Multi-select, Status, Date, Person, Files & media, Checkbox, URL, Phone, Email, Relation, Rollup, Formula, Button, ID, Place, Created time, Created by, Last edited time, Last edited by, Description, Files, AI Summarize, AI Translate, Google Drive File, Figma File, GitHub Pull Requests, Zendesk Ticket |
| **Query & Organization** | Basic & Advanced Filter groups, Multi-level Sort, Group & Sub-group, Conditional color, Property visibility, Search, Load limit (25/50/100) |
| **Data Sources & Linking** | Multi-source views, Linked view of data source, Database Templates (`New` dropdown), Peek mode defaults, Manage in Notion Calendar |

## 5. Collaboration, AI & Productivity
| Feature | Location / Entry | Observed Status |
|---|---|---|
| Share & Permissions | Topbar `Share` | Available (invite, Full/Edit/Comment/View access, General access, Advanced) |
| Publish to Web (Notion Sites) | Topbar `Share -> Publish` | Available (Basic sites on Free; Custom sites on Plus+) |
| Comments & Discussions | Inline toolbar, Page header, DB records | Available |
| Suggest Edits | Page `Actions -> Suggest edits` | Available |
| Inbox & Notification Filters | Sidebar `Inbox` | Available (Unread/Archived/All; Access/Discussions/Mentions/Automations/Updates/Workspace) |
| Version History | Page `Actions -> Version history` | UI accessible; retention depth gated by plan |
| Updates & Analytics | Page `Actions -> Updates & analytics` | Available (view history toggle in Settings) |
| Notion AI Chat & Floating AI | `/ai` & bottom-right `ai` button | Trial / credit-gated on Free Plan |
| Inline AI Skills | Selection toolbar (`Improve writing`, `Proofread`, `Explain`, `Reformat`, `Edit with AI`) | Trial / credit-gated on Free Plan |
| Meetings & Notetaker | `/meet` & Sidebar `Meetings` tab | Requires Desktop App + Calendar connection |

## 6. Settings, Administration, Import & Export
| Feature | Location / Entry | Observed Status |
|---|---|---|
| Account & Preferences | `Ctrl+,` -> `Preferences` | Light/Dark/System, High contrast, Language, Date/Number/Timezone, Start page, Privacy |
| Notification Settings | `Ctrl+,` -> `Notifications` | Live meeting popups, Slack/Discord/Teams, Email digests |
| Workspace General | `Ctrl+,` -> `General` | Name, Icon, Custom landing page, Allowed domains, Full workspace export, Delete workspace |
| Import | `Ctrl+,` -> `Import` / `Actions -> More` | CSV, PDF, Text/MD, HTML, Word + 9 third-party apps |
| Export | `Actions -> More -> Export` | PDF, HTML, Markdown & CSV; Current/All views; Subpages & folders |
| Connections & Notion MCP | `Ctrl+,` -> `Connections` / `Notion MCP` | Browse/Manage third-party integrations & MCP |
| Trash & Recovery | Sidebar footer `Trash` | 30-day retention, search, filters (`Last edited by`, `In`, `Teamspaces`), Restore/Delete |
| Enterprise / Business Controls | `Upgrade plan` matrix | SAML SSO, SCIM, Audit log, DLP/SIEM, Granular DB permissions, Private teamspaces (Paid tiers) |
