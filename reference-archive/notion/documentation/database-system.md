# Notion Database System Deep-Dive

Observed architecture and behavior of Notion's relational database engine in `https://app.notion.com/` (`To Do List` & `Phase0 Test DB`), cross-referenced with `https://www.notion.so/help`.

---

## 1. Core Architecture: Data Sources vs Views
- A Notion **Database** separates underlying **Data Sources** (schema + records/pages) from **Views** (visual projections).
- A single database block can display multiple view tabs (`Table`, `Board`, `Gallery`, `Calendar`, `List`, `Timeline`, etc.), each storing independent **Layout**, **Filter**, **Sort**, **Group / Sub-group**, **Property visibility**, **Conditional color**, and **Load limit** (`25` / `50` / `100`) settings.
- **Linked Views (`/linked view of data source`):** Embed a live synchronized projection of any workspace data source inside another page without duplicating records.
- **Every Record Is a Page:** Clicking a record opens a full block-capable Notion page in **Side Peek** (`?p=<id>&pm=s`), **Center Peek**, or **Full Page** mode, complete with `Previous`/`Next` row navigation, properties header, `Discussions`, and body blocks.

## 2. Database View Layouts (11 Observed)
| View Layout | Visual & Behavioral Differences | View-Specific Settings Observed |
|---|---|---|
| **Table** | Spreadsheet grid (`Name` primary `280px` col + `200px` property cols, `36px` header, `37px` rows), inline cell editing, column resize/reorder, `+` add property, bottom `Calculate` aggregations | Wrap all columns, Row height, Vertical lines, Load limit (`50`) |
| **Board** | Kanban columns grouped by `Status`, `Select`, `Multi-select`, `Person`, or `Relation`. Column header shows colored status pill + count + `+ New page` button | `Group by`, `Sub-group`, `Color columns`, `Card preview` (`None`/Cover/Content), `Card size` (`Small`/`Medium`/`Large`), `Card layout` (`Compact`/`List`) |
| **Gallery** | Responsive multi-column card grid showing large preview area + title + visible properties + trailing `+ New page` card | `Card preview`, `Card size`, `Fit image`, `Wrap all properties` |
| **Calendar** | 7-column month/week grid (`Sun–Sat`), red circular badge on today (`Dec 2`), `< Today >` navigation, `No date (N)` drawer pill, `Manage in Calendar` button | `Show calendar by` (Date prop), `Show calendar as` (`Month`/`Week`), `Show weekends` toggle, default `Center peek` |
| **Timeline** | Horizontal Gantt bar timeline (`Month`/`Week`/`Quarter`/`Year` zoom), vertical red today indicator line, `No date (N)` counter, optional left table pane | `Show timeline by` (Date/Start-End), `Show table` toggle, `Manage in Calendar` |
| **List** | Compact minimalist rows (`30px` height) with icon/checkbox on left and right-aligned property chips/dates (`To Do List`) | `Show page icon`, `Directly edit page name` (inline rename), `Property visibility` |
| **Chart** | 5 chart subtypes (`Vertical bar`, `Horizontal bar`, `Line`, `Donut`, `Number`) | X/Y axis, grouping, aggregation (Paid Plus+ tier) |
| **Feed** | Chronological card stream for updates/notes | Card content & author metadata |
| **Map** | Geographic pin view driven by `Place` property | Location property mapping |
| **Dashboard** | Multi-widget container combining views/charts | Layout grid |
| **Form** | Shareable intake form creating new database rows on submission | Form questions mapped to properties |

## 3. Database Properties (29 Observed Types)
Extracted directly from `New property` (`screenshots/databases/database-property-types.png` and `table-add-property-grid.png`):
- **Core:** `Text`, `Number`, `Select` (single tag), `Multi-select` (multiple tags), `Status` (3-group workflow: *To-do / Not started*, *In progress*, *Complete / Done* — renders as pill or checkbox), `Date` (start/end, time, reminders), `Person`, `Files & media`, `Checkbox`, `URL`, `Email`, `Phone`, `Place`, `ID` (auto-incrementing unique prefix-ID), `Button` (trigger workflow actions)
- **Relational & Computed:**
  - `Relation`: One-way or two-way (synced) link to rows in another (or same) database.
  - `Rollup`: Aggregates a target property across a `Relation` (`Show original`, `Count all`, `Count values`, `Count unique`, `Sum`, `Average`, `Median`, `Min`, `Max`, `Range`, `Percent checked`, `Earliest/Latest date`).
  - `Formula`: Notion Formulas 2.0 expression engine supporting typed lists, `let()`/`lets()`, `map()`, `filter()`, `if()`, date math, string formatting, and cross-relation property traversal (`prop("Relation").map(current.prop("Status"))`).
- **System Audit:** `Created time`, `Created by`, `Last edited time`, `Last edited by`
- **AI & Connected Properties:** `Summarize` (AI), `Translate` (AI), `Description`, `Files`, `Google Drive File`, `Figma File`, `GitHub Pull Requests`, `Zendesk Ticket`

## 4. Filtering, Sorting, Grouping & Templates
- **Filter:** Quick property filter chips (`Filter by…`) plus **Advanced Filters** supporting nested `AND` / `OR` rule groups (`Where <Property> <Operator> <Value>`).
- **Sort:** Multi-rule priority stack (`Ascending` / `Descending`) across any property; drag-to-reorder priority.
- **Group & Sub-group:** Group rows/cards/columns by Status, Select, Multi-select, Person, Date (Day/Week/Month/Year), Checkbox, or Text; supports `Hide empty groups` and `Color columns`.
- **Conditional Color:** Rule-based row/card tinting based on property conditions.
- **Database Templates (`New v` dropdown -> `+ New template`):** Pre-defines icon, cover, default property values, and nested page blocks (including self-referential linked views filtered by template title) for 1-click record creation or default new-row template assignment.

## 5. Reference Screenshots & Recording
- Views: [view-table-populated.png](../screenshots/database-views/view-table-populated.png), [view-board.png](../screenshots/database-views/view-board.png), [view-gallery.png](../screenshots/database-views/view-gallery.png), [view-calendar.png](../screenshots/database-views/view-calendar.png), [view-timeline.png](../screenshots/database-views/view-timeline.png), [to-do-list-database-default.png](../screenshots/databases/to-do-list-database-default.png)
- Menus & Peek: [database-view-settings-menu.png](../screenshots/databases/database-view-settings-menu.png), [database-layout-picker.png](../screenshots/databases/database-layout-picker.png), [database-property-types.png](../screenshots/databases/database-property-types.png), [database-filter-menu.png](../screenshots/databases/database-filter-menu.png), [database-sort-menu.png](../screenshots/databases/database-sort-menu.png), [database-record-side-peek.png](../screenshots/databases/database-record-side-peek.png)
- Walkthrough Video: [database-walkthrough.mp4](../recordings/database/database-walkthrough.mp4)
