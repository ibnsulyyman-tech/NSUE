# Notion Public Website Map (`https://www.notion.com/`)

> **Capture scope:** Live public marketing site inspected via Chrome DevTools MCP (`isolatedContext: "public-website"`) across desktop (`1440×900`, `1280×800`), tablet (`768×1024`), and mobile (`390×844`, `360×800`). No authentication bypassed or credentials accessed.

## Top-Level Information Architecture

```mermaid
flowchart TD
  HOME["/ — Homepage<br/>(A shared brain for your team and agents)"]

  HOME --> PROD["Product"]
  HOME --> HOWTO["How to<br/>(/a-new-shape-for-work)"]
  HOME --> ENT["/enterprise"]
  HOME --> RES["Resources Mega Menu"]
  HOME --> PRICE["/pricing"]
  HOME --> DEMO["/contact-sales<br/>(Request a demo)"]
  HOME --> AUTH["/signup & /login"]

  PROD --> P_ALL["/product/all-features (326 features directory)"]
  PROD --> P_AI["/product/ai & /product/agents"]
  PROD --> P_NOTE["/product/notetaker"]
  PROD --> P_DL["/download"]
  PROD --> P_DEV["/product/dev"]
  PROD --> P_EXT["/product/enterprise-search, /ai-meeting-notes, /demos"]

  RES --> R_FOR["Notion for: /enterprise, /teams, /startups, /product/dev"]
  RES --> R_DISC["Discover: /releases, /customers, /webinars, /templates, /explore-consultants, /blog"]
  RES --> R_LEARN["Learn: academy.notion.com, /product/demos, /help"]
  RES --> R_CON["/connections & /integrations"]

  HOME --> FOOT["Global Footer (22 locales + legal + company)"]
  FOOT --> COMP["/about, /careers, /security, notion-status.com, trust/privacy-policy"]
```

## Two Coexisting Design Systems Observed Across Public Routes

Inspection across 15+ live URLs revealed two visual sub-templates currently served on `www.notion.com`:

| Surface Group | Representative Routes | Header CTA Style | Typography & Palette |
| :--- | :--- | :--- | :--- |
| **`notionNeue` ("Tatami Neue")** | `/`, `/product/all-features`, `/product/notetaker`, `/a-new-shape-for-work`, `/releases` | Light pill (`#f6f5f4` / hover) or Solid Black Pill CTA (`#000000`, `9999px` radius), transparent overlay / crisp `64px` sticky bar | `"Die Grotesk"` display (`80px` / `54px`), `NotionInter` body, warm light gray `#f6f5f4` secondary surfaces |
| **Classic Notion Editorial** | `/product/ai`, `/enterprise`, `/pricing`, `/templates`, `/customers`, `/connections`, `/download`, `/security`, `/contact-sales` | Notion Blue `#097fe8` rounded-rect CTA (`Try Notion`, `Try for free`, `Request a demo`), hand-drawn stippled editorial illustrations | `NotionInter` headings + editorial halftone spot art, Notion Blue `#097fe8` / soft sky tint `#e6f3fe` secondary CTAs |

## Primary Visitor Journeys

1. **Product & AI Discovery:** `/` -> `/product/notetaker` (Announcement banner) or `/product/ai` -> `/product/all-features` -> `/signup`.
2. **Enterprise Evaluation:** `/` -> `/enterprise` or `/pricing` -> `/security` -> `/contact-sales`.
3. **Self-Serve Conversion:** Any top nav `"Try Notion"` pill or hero `"Get Notion free"` -> `/signup?from=marketing&pathname=...`.
4. **Template & Integration Onboarding:** `Resources` -> `/templates` (Marketplace search + category cards) or `/connections` -> individual template/connector detail page.
5. **Social Proof Exploration:** Homepage customer workspace carousel (`/`, 15 brands including OpenAI, A24, Figma, Ramp, Cursor, Substack, Nvidia, Clay, Lamborghini, David Zwirner, Vercel, Faire, Lovable, goop, Discord) -> `/customers` -> `/customers/<slug>`.
