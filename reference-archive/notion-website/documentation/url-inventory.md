# Notion Public Website URL Inventory

- **Source Artifact:** `assets/manifests/master-url-inventory.json`, `assets/manifests/homepage-dom-extract.json`, `assets/manifests/page-all-features.json`, and subpage link extractions.
- **Total Unique Clean URLs Aggregated:** `264` URLs across `https://www.notion.com` and official subdomains (`academy.notion.com`, `developers.notion.com`, `labs.notion.com`, `www.notion-status.com`, `app.notion.com/p/...`).

## 1. Core Marketing Routes & Navigation Targets

| Category | URL | Label / Context | Inspection Status |
| :--- | :--- | :--- | :--- |
| Home | `https://www.notion.com/` | Main homepage (`Notion homepage`) | Fully inspected + responsive + videos |
| Announcement | `https://www.notion.com/product/notetaker` | Top announcement banner (`Introducing Notion Notetaker`) | Visited + screenshotted |
| Navigation Link | `https://www.notion.com/product/all-features` | Top nav `Product` (`326 features` directory) | Visited + screenshotted + 234 links extracted |
| Navigation Link | `https://www.notion.com/a-new-shape-for-work` | Top nav `How to` (50,964px editorial essay) | Visited + screenshotted |
| Navigation Link | `https://www.notion.com/enterprise` | Top nav `Enterprise` & `Notion for` | Visited + screenshotted + full-page |
| Pricing | `https://www.notion.com/pricing` | Top nav & footer `Pricing` | Visited + billing toggle + FAQ recorded |
| Sales | `https://www.notion.com/contact-sales` | `Request a demo` (header, hero, final CTA, footer) | Visited + form schema extracted |
| Auth Entry | `https://www.notion.com/signup?from=marketing&...` | `Try Notion` / `Get Notion free` | Destination link mapped (not submitted) |
| Auth Entry | `https://www.notion.com/login?from=marketing&...` | Account icon button (`Log in`) | Destination link mapped |

## 2. `Resources` Mega Menu Links

| Group | Label | URL | Inspected |
| :--- | :--- | :--- | :--- |
| Notion for | Enterprise | `https://www.notion.com/enterprise` | Yes |
| Notion for | Small businesses | `https://www.notion.com/teams` | Mapped via nav |
| Notion for | Startups | `https://www.notion.com/startups` | Mapped via nav |
| Notion for | Developers | `https://www.notion.com/product/dev` | Mapped via nav |
| Discover | What's New | `https://www.notion.com/releases` | Yes (`34,095px`) |
| Discover | Customer stories | `https://www.notion.com/customers` | Yes |
| Discover | Webinars | `https://www.notion.com/webinars` | Mapped via nav |
| Discover | Templates | `https://www.notion.com/templates` | Yes (`Marketplace`) |
| Discover | Consultants | `https://www.notion.com/explore-consultants` | Mapped via nav |
| Discover | Blog | `https://www.notion.com/blog` | Mapped via nav |
| Learn | Academy | `https://academy.notion.com/` | External subdomain mapped |
| Learn | Product tours | `https://www.notion.com/product/demos` | Mapped via nav |
| Learn | Help Center | `https://www.notion.com/help` | Mapped via nav |
| Footer bar | Notion app | `https://www.notion.com/download` | Yes |

## 3. Product, AI & Feature Pages Discovered

- `https://www.notion.com/product` & `https://www.notion.com/product/features`
- `https://www.notion.com/product/ai` (inspected in full)
- `https://www.notion.com/product/agents`
- `https://www.notion.com/product/enterprise-search`
- `https://www.notion.com/product/ai-meeting-notes`
- `https://www.notion.com/product/notion-for-product-development`
- `https://www.notion.com/product/ai/use-cases` + 6 individual AI use-case URLs (`onboard-a-new-hire`, `go-from-brainstorm-to-roadmap`, `automate-weekly-reporting`, `triage-product-feedback`, `resolve-support-tickets-in-slack`, `respond-to-security-alerts-faster`)
- `https://www.notion.com/explore`
- `https://www.notion.com/connections` (inspected) & `https://www.notion.com/integrations`
- `https://www.notion.com/custom-agent-templates/*` (`email-assistant`, `calendar-optimizer`, `ocr`, `knowledge-librarian`)
- `https://www.notion.com/templates/category/*` (`get-things-done`, `organize-your-knowledge`, `create-content`, `manage-customers`, `run-your-business`, `make-better-decisions`, `keep-life-on-track`)

## 4. Customer Stories Discovered

- Hub: `https://www.notion.com/customers` (`?page=1` .. `?page=5`)
- Featured Case Studies Linked from Homepage & Hub: `/customers/openai` (inspected), `/customers/figma`, `/customers/ramp`, `/customers/cursor`, `/customers/clay`, `/customers/vercel`, `/customers/faire`, `/customers/toyota`, `/customers/remote`, `/customers/baseten`, `/customers/brainlabs-notion-notetaker`, `/customers/roompricegenie`, `/customers/dana-indonesia-code-migration`

## 5. Footer, Company, Trust & Localization Routes

- Company: `/about`, `/careers`, `/security` (inspected), `https://www.notion-status.com/`, `https://app.notion.com/p/28ffdd083dc3473e9c2da6ec011b58ac` (`Terms & privacy`), `https://www.notion.com/trust/privacy-policy#california` (`Your privacy rights`), `/community`.
- **22 Localized Root Prefix Routes** (available via Footer Language Picker):
  `/en-US`, `/id`, `/da`, `/de`, `/en-GB`, `/es-ES`, `/es`, `/fr`, `/it`, `/nl`, `/nb`, `/pt`, `/fi`, `/sv`, `/vi`, `/he`, `/ar`, `/th`, `/ko`, `/ja`, `/zh-CN`, `/zh-TW`.
- *Full raw alphabetical dump of all 264 discovered clean URLs is preserved in [`master-url-inventory.json`](../assets/manifests/master-url-inventory.json).*
