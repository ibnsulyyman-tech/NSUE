# NSUE Use Case Architecture (Configuration Over Core Platform)

Demonstrates how the **Nigerian Students' Union in Egypt (NSUE)** digital administration workspace (as defined in [NSUE_Administration_Vision_and_Operating_Context.md](../../NSUE_Administration_Vision_and_Operating_Context.md) and [NSUE-Digital-Administration-Headquarters.md](../NSUE-Digital-Administration-Headquarters.md)) runs **purely as workspace data, templates, databases, linked views, and permissions** on top of the generic Notion-style core platform.

> **Architectural Rule:** Zero NSUE-specific table names, office titles, constitutional rules, or workflow states are hardcoded into the core application codebase. Every NSUE construct maps cleanly to reusable platform primitives (`workspaces`, `pages`, `blocks`, `databases`, `database_views`, `relations`, `rollups`, `formulas`, `permissions`, `templates`).

---

## 1. Mapping NSUE Governance to Core Platform Primitives

| NSUE Operational Requirement | Core Platform Primitive(s) Used | Notes / Configuration Pattern |
|---|---|---|
| **NSUE Workspace (`>4,000` student community)** | `workspaces` + `workspace_members` | Workspace named `NSUE`; roles mapped to `owner` (Admin/GenSec), `admin` (President/GenSec), `member` (Executive Officers), `guest` (Committee/Uni Reps) |
| **Digital Administration Headquarters & Dashboards** (`HQ`, `General Secretary Dashboard`, `President Dashboard`) | `pages` + Linked `database_views` (`collection_view`) | Top-level overview pages embedding 8–9 filtered Linked Views from central registers (Tasks, Meetings, Decisions, Reports, Projects, Quick Capture) |
| **8 Isolated Executive Office Pages** (Presidency, GenSec, Education, PRO, Finance, International Affairs, Women Affairs, Social) | Top-level `pages` (`visibility = 'shared_explicit'`) + Linked Views | Placed at workspace root (not nested under HQ) so permission inheritance never leaks one office's internal drafts to another; each office page embeds Linked Views filtered to its own office |
| **Executive Directory (9–12 Constitutional Roles)** | `databases` + `relations` + `rollups` | Master directory DB with `Select` (`Office`), `Person` (`Notion Account`), `Text` (`Current Holder`), synced `relations` to Tasks/Reports/Meetings/Projects, and `rollups` (`Tasks per Executive`, `Overdue Tasks`) |
| **Executive Task Register** | `databases` (13 views: Table, Board by Status, Calendar by Deadline, Overdue, Awaiting Approval, By Executive, By Department) | Uses `Status` 3-group workflow (`Not Started` -> `In Progress` -> `Completed`), `Select` (`Priority`, `Approval Status`), `Date` (`Due Date`), `Formula` flags (`Completed/Outstanding/Overdue`), and dual `relations` |
| **Meetings & Minutes** | `databases` + Page Templates (`Template: Official Meeting Minutes`) | Records `Meeting Date`, `Chairperson`, `Attendees` (relation), `Decisions` (relation), `Action Items` (relation), `Meeting Month` (formula), Calendar + Chart views |
| **Decisions & Resolutions Register** | `databases` + `relations` | Tracks `Decision-Making Body`, `Approval Status`, `Implementation Status`, linked `Meeting Source` and `Related Tasks` |
| **Executive Activity Reports** | `databases` + Page Templates (`Template: Weekly Executive Report`) | Weekly/Bi-weekly/Monthly executive submissions linked to `Executive Directory` and `Executive Task Register` |
| **Egyptian Universities & Institutional Contacts** | Two `databases` linked via two-way `relations` | Tracks university student population estimates, verification status, student reps, Nigerian Embassy/diplomatic contacts, and follow-up dates |
| **Projects, Programmes & Events (Engine B)** | `databases` (Table + `Project Timeline` view) + `Template: Project Brief` | Tracks project leads, budgets, milestones, linked tasks, meetings, and outcomes |
| **Media, Announcements & Communications** | `databases` (Calendar view `Content Calendar` + Kanban) | Manages drafts, PRO approval workflow, platform multi-select, and publication dates |
| **Administrative Quick Capture Inbox** | `databases` (`New & Needs Clarification`, `Ready for Review`) | Rapid intake queue triaged by General Secretary into Meetings, Tasks, Decisions, or Projects via dual relations |
| **Finance & Budget Records *(Restricted)*** | Isolated top-level `page` + `databases` + strict `permissions` | Excluded from general HQ dashboard; shared only with Financial Secretary, President, and General Secretary (`can_view`/`full_access` ACLs) |
| **Student Enquiries & Support Cases *(Confidential)*** | Isolated top-level `page` + `databases` (`ID` property `CASE-#`) + strict `permissions` | Protects sensitive student welfare cases via explicit ACLs; tracks escalation status & resolution summaries |
| **Institutional Memory & Handover Register** | `pages` + `databases` (`Handover Register`) | Preserves tenure records, account/asset transfers, and onboarding checklists (`NSUE Executive Onboarding`) so new administrations do not start from zero |

---

## 2. How Our Platform Improves on Stock Notion for NSUE

In `docs/NSUE-Digital-Administration-Headquarters.md`, NSUE encountered two real-world limitations in Notion's Free Plan:
1. **Linked View Permission Inheritance:** In stock Notion Free, viewing a Linked Database View on an Office Page required granting broad access to the underlying source database (and Granular Row Permissions required `$20/member/mo` Business plan).
   - **Our Architecture's Solution:** Because `permissions` and PostgreSQL RLS govern both `databases` and row-backed `pages`, an Office Page can embed a Linked View of `Executive Task Register` where RLS enforces office/assignee scoping cleanly at the database layer—without per-seat SaaS lock-in.
2. **Native Database `+ New` Templates:**
   - **Our Architecture's Solution:** Database templates (`is_template = true`) are first-class platform records assignable as default row templates via API or UI, so `Official Meeting Minutes`, `Weekly Executive Report`, and `Project Brief` auto-populate on `+ New`.

---

## 3. Recommended NSUE Workspace Bootstrap (Seed Pack Pattern)

Instead of hardcoding NSUE into `src/`, Phase 2+ should support a generic **Workspace Template / Seed Pack JSON** importer (`Import & Export Module`) that can instantiate:
- Any organization's workspace from a declarative JSON/Markdown bundle (pages, databases, properties, views, linked views, and default templates), making NSUE **Template Pack #1** while keeping the core platform reusable for any student union, NGO, or team.
