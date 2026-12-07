# Features Not Directly Inspected or Tier-Gated

Features observed in the UI (e.g., `Upgrade plan` matrix, `Settings`, `Add a new view`) that could not be fully exercised due to plan tier, account integrations, or single-member workspace state.

---

## 1. Subscription Tier Gated Features (Free Plan Limitations)
Observed directly in `Settings & members -> Upgrade plan`:

| Feature | Required Plan | Observed State on Free Plan |
|---|---|---|
| **Full Notion AI / Agent / Custom Agents / Enterprise Search / Workers** | Business (`$20–$24/mo`) / Trial | Limited trial only; AI credits & Custom Agents unavailable without upgrade |
| **Notion Notetaker (automated meeting transcription)** | Business / Desktop App | Setup checklist shown; requires Desktop App + Calendar + plan quota |
| **Database Charts** (`Vertical bar`, `Horizontal bar`, `Line`, `Donut`, `Number`) | Plus (`$10–$12/mo`) | Listed in `/` and `Add view`, full multi-chart usage gated to Plus+ |
| **Custom Sites & Custom Forms** | Plus (`$10–$12/mo`) | Basic sites/forms only on Free |
| **Expanded File Uploads & Unlimited Blocks (team)** | Plus (`$10–$12/mo`) | Free plan has storage / upload size limits |
| **Extended Version History** | Plus (30 days) / Business (90 days) / Enterprise (Unlimited) | Modal opens (`Select a version to preview.`), limited retention |
| **Private Teamspaces & Granular Database Permissions** | Business (`$20–$24/mo`) | Single personal space; granular row/property ACLs unavailable |
| **Page Verification (`Verify any page`)** | Business (`$20–$24/mo`) | Not active on Free |
| **Member & Guest Directory Export** | Plus+ / Business | Export button disabled in `General` settings (`Upgrade to get a list...`) |
| **SAML SSO & Domain Verification** | Business / Enterprise | Not accessible on Free |
| **SCIM User Provisioning, Audit Log, DLP/SIEM, Zero LLM Data Retention** | Enterprise (`$28–$35/mo`) | Not accessible on Free |

## 2. External Integration & Hardware-Dependent Features
- **Calendar Sync & Live Meeting Notetaker:** Requires connecting Google Calendar / Notion Calendar and installing the Windows/macOS Desktop App for system audio capture.
- **Third-Party Connections & Synced Databases:** Slack, Discord, Microsoft Teams, Google Drive, Figma, GitHub, Jira, Zendesk, Asana, Confluence, Linear, etc. were inspected via UI lists (`Connections`, `Import`, `/embed`, `Property types`) without authenticating external OAuth accounts.
- **Notion MCP Settings:** Tab exists under `Settings -> Features -> Notion MCP`, requires MCP client/token configuration.

## 3. Multi-User Collaboration Edge Cases
- Real-time multi-cursor editing, presence avatars, access request approvals, `@mention` notification delivery in Inbox, and resolved/reopened comment threads in a populated multi-member workspace were documented via UI controls & Help reference rather than multi-account simulation.
