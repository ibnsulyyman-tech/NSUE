# Notion Public Website Responsive Behaviour

Tested live across all 5 required viewport profiles using `chrome-devtools` `emulate` on `https://www.notion.com/` (`pageId: 3`). Zero horizontal overflow (`scrollWidth <= innerWidth`) was observed at any breakpoint.

## 1. Breakpoint & Viewport Measurements Matrix

| Profile | Viewport (`W × H`) | Observed `scrollWidth` | Overflow? | Document `scrollHeight` | `H1` Computed Font / Line Height | Header Mode (`64px`) | Hero CTA Layout |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop** | `1440×900` | `1425px` (excl. scrollbar) | `false` | `4821px` | `80px / 80px` | Full 3-zone desktop nav (`Product`, `How to`, `Enterprise`, `Resources v`, logo, `Pricing`, `Request a demo`, `Log in`, `Try Notion`) | Side-by-side (`155×44` & `162×44`) |
| **Laptop** | `1280×800` | `1265px` | `false` | `4736px` | `80px / 80px` | Full 3-zone desktop nav | Side-by-side |
| **Tablet** | `768×1024` | `753px` | `false` | `4500px` | `64px / 64px` | Collapsed mobile/tablet bar (`Notion N`, `Try Notion`, `Open navigation` hamburger) | Side-by-side |
| **Mobile** | `390×844` | `375px` | `false` | `4612px` | `40px / 40px` | Collapsed mobile bar + full-screen `100dvh` drawer overlay | Side-by-side (`Get Notion free`, `Request a demo`) |
| **Small Mobile** | `360×800` | `345px` | `false` | `4753px` | `40px / 40px` | Collapsed mobile bar | **Full-width stacked vertical buttons** |

## 2. CSS Media Query Breakpoints Found in Stylesheets

Extracted from `styles/design-tokens/homepage-tokens.json`:
- `(min-width: 600px)`
- `(max-width: 839px)` / `(min-width: 840px)`
- `(max-width: 1079px)` / `(min-width: 1080px)` — switches top header between collapsed hamburger bar and full horizontal links!
- `(min-width: 1280px)`
- `(min-width: 1440px)`
- `(prefers-reduced-motion: reduce)` & `(pointer: coarse)`

## 3. Section-by-Section Adaptation Notes

- **Announcement Banner:** Desktop (`1440`/`1280`) displays inline horizontally; below `840px` (`768`, `390`, `360`), `New` badge wraps above `"Introducing Notion Notetaker"` and `"Learn more ->"` with `×` dismiss icon top-right.
- **Navigation Header:** Below `1080px` (`768×1024`, `390×844`, `360×800`), links move into a full-viewport white drawer triggered by hamburger button (`mobile-drawer-390x844.png`), while `Try Notion` remains visible beside the hamburger icon.
- **Hero Stage Mockup:** Desktop shows the entire macOS desktop wallpaper frame (`1252×783`); Tablet crops slightly closer around the Notion + dock interface; Mobile (`390px`, `360px`) tightens the preview container (`max-width: calc(100% - gutter)`) showing Notion sidebar, ChatGPT window, and macOS dock with top-right `Pause` button relocated cleanly inside the upper-right corner (`homepage-390x844.png`).
- **Footer:** At `<= 768px` (verified in tablet/mobile DOM snapshots), the `"We shape our tools..."` Marshall McLuhan quote block is hidden, leaving Notion logo mark + stacked footer link groups + `© 2026 Notion Labs, Inc.` + `Cookie settings` + `English (US)` selector.

## 4. Representative Subpage Responsive Verification (Phase 0B.1)

| Route | Viewport | `scrollWidth` | Overflow? | `scrollHeight` | `H1` Font Size | Observed Layout Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/pricing` | `768×1024` | `753px` | `false` | `10223px` | `64px` | Collapsed header; billing toggle centered; plan cards stack cleanly (`pricing-768x1024.png`) |
| `/pricing` | `390×844` | `375px` | `false` | `6094px` | `40px` | Customer logo strip hidden; full-width billing toggle; single-column tier cards (`pricing-390x844.png`) |
| `/product/ai` | `768×1024` | `753px` | `false` | `11606px` | `54px` | Collapsed header; split hero transitions cleanly (`product-ai-768x1024.png`) |
| `/product/ai` | `390×844` | `375px` | `false` | `10744px` | `42px` | Vertical hero stack (`product-ai-390x844.png`) |
| `/templates` | `768×1024` | `753px` | `false` | `9027px` | `32px` | Search bar & category grid adapt cleanly (`templates-768x1024.png`) |
| `/templates` | `390×844` | `375px` | `false` | `14873px` | `26px` | Single/two-column category cards; full-width search bar (`templates-390x844.png`) |
| `/customers/openai` | `768×1024` | `753px` | `false` | `10040px` | `42px` | Cream hero panel + media stack (`customers-openai-768x1024.png`) |
| `/customers/openai` | `390×844` | `375px` | `false` | `12503px` | `42px` | Vertical cream hero above editorial video/photo (`customers-openai-390x844.png`) |
