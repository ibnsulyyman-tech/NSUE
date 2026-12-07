# Phase 2 — Design System Implementation

## 1. Strict 5-Theme Isolation Strategy

All five visual systems are isolated under explicit `[data-design-system="<id>"]` attribute selectors (`src/styles/themes/*.css`), preventing tokens, button radii, typography scales, or surface colors from leaking across experiences:

| Theme ID | Scope | Canvas | Primary CTA | Button Radius | Display Scale (`H1`) | Source File |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `notion-neue` | Public | `#ffffff` | `#000000` (`#f6f5f4` secondary) | `9999.01px` | `80px -> 64px -> 40px` (`Die Grotesk`) | `src/styles/themes/notion-neue.css` |
| `classic-editorial` | Public | `#ffffff` | `#097fe8` (`#e6f3fe` secondary) | `8px` | `64px -> 54px -> 40px` (`NotionInter`) | `src/styles/themes/classic-editorial.css` |
| `developer-cobalt` | Public | `#1118a8` | `#ffffff` (ink `#1118a8`) | `6px` | `64px -> 40px` (`NotionInter`) | `src/styles/themes/developer-cobalt.css` |
| `workspace-light` | App | `#ffffff` (`--c-bacPri`), `#f9f8f7` sidebar (`--c-bacSec`) | `#2783de` (`--c-bluBacAccPri`) | `6px` | `40px` Page Title, `30px` H1 | `src/styles/themes/workspace-light.css` |
| `workspace-dark` | App | `#191919` (`--c-bacPri`), `#202020` sidebar (`--c-bacSec`) | `#2383e2` (`--c-bluBacAccPri`) | `6px` | `40px` Page Title, `30px` H1 | `src/styles/themes/workspace-dark.css` |

## 2. Font Strategy & Proprietary Binary Limitation

- **Observed Reference Fonts:** `reference-archive/notion-website/assets/fonts/fonts-manifest.json` and `reference-archive/notion/assets/fonts/fonts-manifest.json` document `"Die Grotesk"`, `"NotionInter"`, `"Lyon-Text"`, and `"iawriter-mono"` loaded from Notion's private CDN (`/front-static/fonts/...`).
- **Implementation Strategy:** Proprietary `.woff2` font binaries are **not redistributed**. Instead, `src/app/layout.tsx` loads open-licensed `Inter` (`--font-inter`) and `JetBrains_Mono` (`--font-mono`) via `next/font/google`, while theme stylesheets preserve `"Die Grotesk"` and `"NotionInter"` at the front of their font-family stacks so local/licensed installs resolve automatically and fall back cleanly to `Inter` without silent substitution.

## 3. Extracted Token Fidelity

- **Public Tokens:** Preserves `--tatami-*` measured palette (`#f6f5f4`, `#dfdcd9`, `#78736f`, `#097fe8`, `#e6f3fe`), `1252px` content track, `64px` sticky header, `160px` desktop section cadence, and media breakpoints (`1080px`, `840px`, `600px`).
- **Workspace Tokens:** Preserves Phase 0 `--c-*` & `--ca-*` variables (`270px` default sidebar, `44px` topbar, `720px` content column, `--c-shaMDPriOut`, `--c-focSha`), plus live `Ctrl+Shift+L` Light/Dark switching.
