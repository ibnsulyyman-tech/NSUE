# Phase 2 — Visual QA & Side-by-Side Comparison Report

- **Test Runner:** Playwright `1.52.0` (`chromium`) against Next.js `15.5.29` (`http://127.0.0.1:3100`)
- **Automated Suite:** `tests/visual/foundation-qa.spec.ts` — **8 / 8 tests passed** (`npm.cmd run test:visual`)
- **Production Build & Typecheck:** `tsc --noEmit` (`0` errors) and `next build` (exit `0`)

---

## 1. Automated Verification Matrix

| Check | Target | Measured Result | Reference Baseline | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Homepage `1440×900`** | `/` | `scrollW <= 1440`, `H1: 80px`, `Header: 64px` | `homepage-1440x900.png` (`80px`, `64px`) | Pass |
| **Homepage `1280×800`** | `/` | `scrollW <= 1280`, `H1: 80px`, `Header: 64px` | `homepage-1280x800.png` (`80px`, `64px`) | Pass |
| **Homepage `768×1024`** | `/` | `scrollW <= 768`, `H1: 64px`, hamburger mode | `homepage-768x1024.png` (`64px`) | Pass |
| **Homepage `390×844`** | `/` | `scrollW <= 390`, `H1: 40px`, side-by-side CTAs | `homepage-390x844.png` (`40px`) | Pass |
| **Homepage `360×800`** | `/` | `scrollW <= 360`, `H1: 40px`, stacked full-width CTAs | `homepage-360x800.png` (`40px`) | Pass |
| **Public Navigation & Footer** | `/` | `Close banner` removes strip; `Resources` opens 3-col mega-menu; `English (US)` opens 22-locale listbox | `resources-mega-menu-open.png`, `language-picker-open.png` | Pass |
| **Public Theme Isolation** | `/pricing`, `/product/dev` | `classic-editorial` (`$20 -> $24` toggle); `developer-cobalt` (`rgb(17, 24, 168)` canvas) | `pricing-annual-viewport.png`, `developers-viewport.png` | Pass |
| **Workspace Light & Dark** | `/workspace` | `270px` sidebar, `44px` topbar, Light `rgb(255, 255, 255)`, Dark `rgb(25, 25, 25)` | `home-1440x900.png`, `dark-mode-to-do-list.png` | Pass |

---

## 2. Side-by-Side Visual Inspection Notes (`tests/visual/artifacts/` vs `reference-archive/`)

### Public Website (`homepage-1440x900.png`, `homepage-360x800.png`, `public-resources-mega-menu.png`)
- **Matches Well:** Header height (`64px`), centered Notion N cube, announcement banner alignment & mobile wrap (`360×800`), two-line H1 centering, pill CTA radii (`9999.01px`), responsive stacking of hero CTAs at `360px`, hero wallpaper backdrop (`hero-desktop-wallpaper.jpg`), and 3-column `Resources` mega-menu card layout (`Notion for`, `Discover`, `Learn`, bottom utility bar).
- **Visual Differences & Limitations:**
  1. **Display Webfont Fallback:** Proprietary `"Die Grotesk"` `.woff2` is not redistributed; `Inter` fallback renders slightly lighter/wider letterforms on large `80px` headlines.
  2. **Hero Composite:** Phase 2 renders a clean static macOS window showcase with `Pause/Resume` state control rather than the multi-step ChatGPT floating overlay animation sequence.
  3. **Dev-Mode Badge:** Screenshots captured under `next dev` display Next.js's small circular `N` dev indicator in the bottom-left corner (absent in production `next start`).

### Authenticated Workspace Shell (`workspace-light-1440x900.png`, `workspace-dark-1440x900.png`)
- **Matches Well:** `270px` sidebar width (`#f9f8f7` Light, `#202020` Dark), `44px` topbar height, `Search or ask Ctrl+K` pill, `Home`/`Chat`/`Meetings` mode tabs, nested expandable `Private` tree, `"Good afternoon"` centered heading, and `Recently visited` cards.
- **Unresolved Visual Issue Identified:**
  1. **Dark-Mode Sidebar SVG Contrast:** `NotionIcon` currently renders static `.svg` files via `<img>` (`public/assets/icons/app/*.svg`) whose paths use dark fills (`#2c2c2b`), causing low contrast in `workspace-dark` mode. **Resolution planned for Phase 3:** render inline SVG components with `currentColor` or apply a dark-theme CSS filter on monochrome UI icons.
