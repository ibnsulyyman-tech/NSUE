# NSUE Notion Database Inventory (13 Databases)

All **13 databases** were inspected via `notion-fetch` (schema + views) and `notion-query-data-sources` (`mode: "rows"` for DBs 1–10; `mode: "view"` for DBs 11–13 after reaching Notion's workspace SQL/rows query quota).

---

## 1. Summary Table

| # | Database Title | DB ID | Data Source (`collection://`) | Parent Location | Props | Views | Rows | Special Features |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | --- |
| 1 | **Executive Directory** | `4276b7741b30811687ecd402ee5d7549` | `4276b774-1b30-8108-9f7f-000bd23bcd5c` | `System Areas & Core Databases` | 23 | 2 | **11** | 4 relations, **6 rollups**, person, email |
| 2 | **Executive Task Register** | `4276b7741b308192864bd456ce4f80b0` | `4276b774-1b30-8137-8ca3-000bba2b01c0` | `System Areas & Core Databases` | 23 | 14 | 0 | 5 relations, **3 formulas**, `status`, board + calendar views |
| 3 | **Meetings and Minutes** | `4276b7741b308179b96acb7ad0714e7c` | `4276b774-1b30-8147-ac2b-000b9db9a45f` | `System Areas & Core Databases` | 20 | 7 | 0 | 8 relations, **1 formula** (`Meeting Month`), calendar view |
| 4 | **Decisions and Resolutions Register** | `4276b7741b3081d483eef370ee55b86d` | `4276b774-1b30-81b3-9db4-000b4832d694` | `System Areas & Core Databases` | 14 | 7 | 0 | 5 relations, `file` |
| 5 | **Executive Activity Reports** | `4276b7741b3081929599efbb7236bb58` | `4276b774-1b30-816b-8456-000bce85f40f` | `System Areas & Core Databases` | 15 | 6 | 0 | 2 relations |
| 6 | **Egyptian Universities and Nigerian Student Representation** | `4276b7741b308161aad0f70f063c2351` | `4276b774-1b30-817f-aee3-000b8b24df30` | `System Areas & Core Databases` | 16 | 8 | 0 | 1 relation, `url`, `number` |
| 7 | **Institutional Relations and Contacts** | `4276b7741b3081ba8dccfa95eca0f229` | `4276b774-1b30-819a-b3d3-000b4d64d9cd` | `System Areas & Core Databases` | 15 | 5 | 0 | 3 relations, `email`, `phone_number` |
| 8 | **Projects, Programmes and Events** | `4276b7741b3081aebc77ddbe4c0eb33b` | `4276b774-1b30-81d4-a14c-000b5b091cf7` | `System Areas & Core Databases` | 16 | 7 | 0 | 4 relations, `status`, `file`, **timeline view** |
| 9 | **Finance and Budget Records** | `4276b7741b30818fad7fe75e8fc8f3d6` | `4276b774-1b30-8129-9830-000b7e80d67d` | `Finance and Budget` | 15 | 7 | 0 | 3 relations, **1 formula** (`Month`), `file`, `number` |
| 10 | **Student Enquiries and Support Cases** | `4276b7741b3081d59275f7f22cbff617` | `4276b774-1b30-81dc-a2d5-000b417679b5` | `Student Enquiries and Support` | 13 | 6 | 0 | 2 relations, **`auto_increment_id`** (`Case ID`), `status` |
| 11 | **Media, Announcements and Communications** | `4276b7741b308106a9b6fa439b9aa17b` | `4276b774-1b30-81dc-8073-000b15d02d38` | `System Areas & Core Databases` | 12 | 6 | 0 | 2 relations, `multi_select`, `status`, `file`, calendar view |
| 12 | **NSUE — Administrative Quick Capture** | `4276b7741b3081a1a335d2da6f1912eb` | `4276b774-1b30-814a-a892-000bc3cd510f` | `Office of the General Secretary` | 13 | 5 | 0 | 6 relations, `status` (`Processing Status`) |
| 13 | **Handover Register** | `4276b7741b3081b595ced7db99154d96` | `4276b774-1b30-8135-8aef-000b166b05e3` | `NSUE Institutional Memory and Continuity` | 11 | 3 | 0 | 2 relations |

**Totals:** `13` databases, `200` total properties, `83` saved database views (including `table`, `board`, `calendar`, and `timeline` layouts), `11` populated rows (all in `Executive Directory`).

---

## 2. Relational Graph (Cross-Database Links)

`Executive Directory` (`collection://4276b774-1b30-8108-9f7f-000bd23bcd5c`) is the central identity hub referenced by **11 of the 12 other databases** (every DB except `Egyptian Universities and Nigerian Student Representation`, which links via `Institutional Relations and Contacts`):

- `Executive Task Register` ↔ `Executive Directory`, `Meetings and Minutes`, `Decisions and Resolutions Register`, `Projects, Programmes and Events`, `NSUE — Administrative Quick Capture`
- `Meetings and Minutes` ↔ `Executive Directory` (`Attendees`, `Chairperson`, `Minutes Prepared By`), `Executive Task Register` (`Action Items`), `Decisions and Resolutions Register` (`Decisions`), `Institutional Relations and Contacts`, `Projects, Programmes and Events`, `NSUE — Administrative Quick Capture`
- `Decisions and Resolutions Register` ↔ `Meetings and Minutes`, `Executive Directory` (`Proposed By`, `Responsible Executive`), `Executive Task Register`, `NSUE — Administrative Quick Capture`
- `Executive Activity Reports` ↔ `Executive Directory`, `Executive Task Register`
- `Egyptian Universities and Nigerian Student Representation` ↔ `Institutional Relations and Contacts`
- `Institutional Relations and Contacts` ↔ `Meetings and Minutes`, `Egyptian Universities...`, `Executive Directory`
- `Projects, Programmes and Events` ↔ `Executive Directory` (`Project Lead`, `Supporting Executives`), `Meetings and Minutes`, `Executive Task Register`
- `Finance and Budget Records` ↔ `Executive Directory` (`Authorised By`, `Recorded By`), `Projects, Programmes and Events`
- `Student Enquiries and Support Cases` ↔ `Executive Directory` (`Assigned Executive`), `Institutional Relations and Contacts`
- `Media, Announcements and Communications` ↔ `Projects, Programmes and Events`, `Executive Directory`
- `NSUE — Administrative Quick Capture` ↔ `Decisions...`, `Meetings...`, `Executive Task Register`, `Executive Directory` (`Related Executive`, `Submitted By`), `Projects, Programmes and Events`
- `Handover Register` ↔ `Executive Directory` (`Office`), `Executive Task Register` (`Pending Assignments`)

---

## 3. Partially Exposed Schema Elements (MCP Limitation)

1. **`status` property options:** Notion MCP's `<data-source-state>` returns `options: []` for all 5 `status` properties (`Executive Task Register.Status`, `Projects, Programmes and Events.Status`, `Student Enquiries and Support Cases.Status`, `Media, Announcements and Communications.Status`, `NSUE — Administrative Quick Capture.Processing Status`). However, saved view `advancedFilter` definitions expose the following active option names:
   - `Executive Task Register.Status`: `Inbox`, `Not Started`, `Waiting`, `Blocked`, `In Progress`, `Completed`, `Cancelled` (also confirmed in `NSUE Executive Onboarding`).
   - `Student Enquiries and Support Cases.Status`: `Received`, `Under Review`, `Assigned`, `Awaiting External Response`, `In Progress`, `Resolved`, `Closed`.
   - `Media, Announcements and Communications.Status`: `Idea`, `Drafting`, `Published`.
   - `NSUE — Administrative Quick Capture.Processing Status`: `New`, `Needs Clarification`, `Ready for Review`, `Processed`, `Archived`.
   - `Projects, Programmes and Events.Status`: Exact status options not exposed in `advancedFilter` (filter on `Completed` observed).
2. **`formula` expressions:** Exact Notion formula ASTs/strings for `Completed Flag`, `Outstanding Flag`, `Overdue Flag` (`Executive Task Register`), `Meeting Month` (`Meetings and Minutes`), and `Month` (`Finance and Budget Records`) are not exposed by `notion-fetch`.
3. **`rollup` configurations:** Exact target relation/property/aggregation configs for the 6 rollups on `Executive Directory` (`Completed Tasks`, `Meetings Attended Count`, `Outstanding Tasks`, `Overdue Tasks`, `Projects per Executive`, `Tasks per Executive`) are not exposed in `<data-source-state>`, though their purpose is clear from their names and `Executive Task Register`'s 3 flag formulas.
