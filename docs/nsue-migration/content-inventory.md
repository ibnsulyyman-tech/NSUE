# NSUE Content, Templates, Pages & Attachments Inventory

**Audit Scope:** All 24 standalone pages, 11 Executive Directory profile pages, and attachment/file properties across all 13 databases.

---

## 1. Standalone Pages Inventory (24 Pages)

### A. `NSUE HQ` Teamspace & Shared Governance Pages (11)

| Title | Page ID | Parent | Key Content & Purpose |
| --- | --- | --- | --- |
| **Teamspace Home** | `a5e6b7741b308306a966815cd2f7459b` | Root (`NSUE HQ`) | Entry point for `NSUE HQ` teamspace; quick links for executives and HQ navigation. |
| **NSUE — Digital Administration Headquarters** | `4276b7741b3081b8844fc9d23cd1de49` | `Teamspace Home` | Main HQ command page: Internal Announcements, Start Here callout, Quick Links to Offices/Dashboards/Templates/Duty Roster, embedded overview views. |
| **NSUE Executive Onboarding** | `4276b7741b30818b8c21f90b417c4834` | `NSUE — Digital Administration Headquarters` | Step-by-step executive onboarding guide covering the 9 offices, task statuses (`Inbox → Not Started → In Progress / Waiting / Blocked → Completed`), reporting cadence, and isolation rules. |
| **Operational Templates** | `4276b7741b30816f9ae7ec5ca748ad09` | `NSUE — Digital Administration Headquarters` | Container page holding the 3 official NSUE operational templates. |
| **Template: Official Meeting Minutes** | `4276b7741b30811299d7fb628790b6f1` | `Operational Templates` | 11-section meeting minutes template (Meeting Info, Attendance, Agenda, Previous Follow-up, Discussion, Decisions, Action Items table, Matters Carried Forward, Next Meeting). |
| **Template: Project Brief** | `4276b7741b308139ab55d20e67c4e074` | `Operational Templates` | 12-section project/event brief template (Background, Problem, Objectives, Beneficiaries, Outcomes, Activities, Responsible Executives, Timeline table, Budget, Risks, Evaluation, Lessons Learned). |
| **Template: Weekly Executive Report** | `4276b7741b3081aab82de2089ae77a3e` | `Operational Templates` | 6-section weekly report template (Completed, Currently Working On, Outstanding, Challenges, Support/Approval Required, Next Week Priorities). |
| **Secretariat Duty Roster & Operating Hours** | `42a6b7741b30817ba27dfe13063b6a7e` | `NSUE — Digital Administration Headquarters` | Operating hours, office coverage schedule, and secretariat duty rotation documentation. |
| **System Areas & Core Databases** | `42a6b7741b308159a83ec46b9c4b9525` | `NSUE — Digital Administration Headquarters` | Container page housing 9 core HQ databases + 2 system subpages (`NSUE Institutional Memory and Continuity`, `Quick Capture Workflow Guide`). |
| **NSUE Institutional Memory and Continuity** | `4276b7741b30818495e2dd6004a07050` | `System Areas & Core Databases` | Long-term archive and handover governance page; houses `Handover Register` DB. |
| **Quick Capture Workflow Guide** | `4276b7741b3081de84efc4c07ac59133` | `System Areas & Core Databases` | SOP for capturing raw notes/updates into `NSUE — Administrative Quick Capture` and triaging them into Tasks, Meetings, and Decisions. |

### B. Office-Nested Documentation (1)

| Title | Page ID | Parent | Key Content & Purpose |
| --- | --- | --- | --- |
| **System Architecture & Build Documentation** | `4276b7741b3081c0bda1e96fc1f0c779` | `Office of the General Secretary` | Build record (`2026-11-29`) documenting workspace architecture, database design, permission isolation model, and pre-build state notes. *(Note: predates the `2026-12-02` addition of `Office of the Sports Secretary`, so it refers to 8 offices.)* |

### C. Top-Level Isolated Pages (13 — Listed in `executive-offices.md`)

- 9 Executive Office Pages (`Presidency`, `General Secretary`, `Education Secretary`, `PRO`, `Financial Secretary`, `International Affairs Secretary`, `Women Affairs Secretary`, `Social Secretary`, `Sports Secretary`).
- 2 Restricted Functional Pages (`Finance and Budget`, `Student Enquiries and Support`).
- 2 Role Oversight Dashboards (`President Dashboard`, `General Secretary Dashboard`).

*(Note: Total standalone pages = 11 HQ/Teamspace + 1 Office-nested + 13 Top-level = **25** pages, or **24** excluding `Teamspace Home`.)*

---

## 2. Database Record Pages (`Executive Directory`: 11 Populated Pages)

All 11 executive rows in `Executive Directory` are full Notion pages containing structured sections:
- `Position Overview`
- `Permanent Responsibilities`
- `Recurring Duties`
- `Key Performance Indicators`
- `Workspace & Assignments` / `Daily Workspace Quick Links` (with `<mention>` link to the executive's Office Page)
- `Relevant Documents & Handover Notes` (empty placeholder list)

---

## 3. Files, Media & Attachments Audit

- **Uploaded files/attachments found in live workspace:** **0**
- **File properties defined in schemas (ready for future uploads):**
  - `Executive Task Register.Supporting Documents` (`file`)
  - `Meetings and Minutes.Attachments` (`file`)
  - `Decisions and Resolutions Register.Supporting Documents` (`file`)
  - `Projects, Programmes and Events.Related Documents` (`file`)
  - `Finance and Budget Records.Supporting Receipt` (`file`)
  - `Media, Announcements and Communications.Media Attachments` (`file`)
- **Custom icons/covers:** Pages use standard Unicode emoji icons (e.g., `🏛️`, `📋`, `🎓`, `📣`, `💼`, `🌍`, `🤝`, `🎭`, `⚽`, `⭐`, `🛡️`, `📝`, `📌`, `📊`). No custom uploaded cover images or custom icon files were observed (`cover: null`).

---

## 4. Not Exposed via Notion MCP (Inaccessible / UI-Only)

1. **Native Database `+ New` Templates:** Notion's internal database template definitions (inside `collection://` settings) are not returned by `notion-fetch` or `notion-query-data-sources`. (The 3 standalone template pages under `Operational Templates` are fully retrieved.)
2. **Explicit Notion Sharing/ACL Member Lists:** Notion's per-page sharing permissions (who is invited to each isolated office page or `Finance and Budget`) are not exposed by `notion-fetch`; however, `System Architecture & Build Documentation` explicitly notes `"zero executives were invited"` at build time, and all 11 `Executive Directory` rows have `Notion Account / Member` empty.
