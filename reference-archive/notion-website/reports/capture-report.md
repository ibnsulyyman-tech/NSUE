# Phase 0B Capture Report — Notion Public Website (`https://www.notion.com/`)

- **Target:** `https://www.notion.com/` and publicly linked subpages
- **Capture Method:** Isolated Chrome DevTools MCP session (`isolatedContext: "public-website"`, `pageId: 3`), preserving the authenticated app session in `pageId: 1` completely untouched.
- **Privacy & Integrity Check:** No login forms submitted, no cookies/session credentials collected, zero changes to `reference-archive/notion/` (`139` files) or `docs/architecture/` (`12` docs).

## 1. Archive Deliverables Summary

| Directory | Contents Captured | Status |
| :--- | :--- | :--- |
| `screenshots/` | **39 PNG files** covering Homepage (`hero`, `fullpage`, all 4 feature/carousel sections), Navigation (`resources-mega-menu-open`, `mobile-drawer-390x844`), Interactions (`customer-carousel-paged`, `language-picker-open`), Product (`all-features`, `notion-ai`, `notetaker`, `download`), Solutions (`a-new-shape-for-work`, `enterprise`, `contact-sales`), Pricing (`annual`, `monthly`, `faq-expanded`, `fullpage`), Templates, Customer Stories (`customers` hub, `customers/openai`), Resources (`connections`, `security`, `releases`), Footer (`1440×900` & `bottom`), and all 5 Responsive widths (`1440×900`, `1280×800`, `768×1024`, `390×844`, `360×800`) | Complete |
| `recordings/` | **7 `.mp4` videos** covering Homepage scroll + triggers, Animations showcase (`Hero` + `Brain`), Navigation (`Resources` mega-menu), Interactions (`Customer carousel` + `Language picker`, `/pricing` billing + FAQ), Customer walkthrough (`/customers` -> `/customers/openai`), and Responsive resize sweep | Complete |
| `assets/` | **68 asset & manifest files** including `1` HTML5 preview `.mp4` (`brain-thinking.mp4`), `10` SVG logos (6 customer SVGs + 4 inline SVGs), `47` SVG icons (5 public app/workspace icons + 42 inline SVGs), `3` illustrations, `2` raster hero backgrounds, `1` font manifest (`40` `@font-face` entries), and `5` JSON manifests (`264` URLs in `master-url-inventory.json`) | Complete |
| `styles/` | **4 structured style extractions** (`homepage-tokens.json` with `1,457` CSS variables & `63` `@keyframes`, `typography-scale.json`, `buttons-links.json`, `homepage-layout-metrics.json`) | Complete |
| `documentation/` | **11 architecture/spec markdown files** (`website-map.md`, `url-inventory.md`, `page-inventory.md`, `navigation-map.md`, `component-inventory.md`, `interaction-map.md`, `animation-inventory.md`, `design-system.md`, `responsive-behaviour.md`, `asset-inventory.md`, `page-layout-specifications.md`) | Complete |
| `reports/` | **4 reconnaissance reports** (`capture-report.md`, `missing-pages.md`, `missing-interactions.md`, `implementation-observations.md`) | Complete |

## 2. Verification Highlights

- **Lazy-Load Observation & Re-Capture:** Initial full-page capture at `scrollY=0` rendered lower sections as skeleton placeholders; re-scrolling smoothly across the full document populated all animated workspace/carousel cards cleanly in both `homepage-fullpage-1440x900.png` and individual section screenshots.
- **Zero Overflow Verification:** Measured `scrollWidth <= innerWidth` across `1440×900` (`1425 <= 1440`), `1280×800` (`1265 <= 1280`), `768×1024` (`753 <= 768`), `390×844` (`375 <= 390`), and `360×800` (`345 <= 360`).
