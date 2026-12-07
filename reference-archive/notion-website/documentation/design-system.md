# Notion Public Website Design System (`Tatami / notionNeue`)

> Extracted directly from live CSS custom properties (`1,457 --tatami-*` variables in `styles/design-tokens/homepage-tokens.json`), loaded `@font-face` rules (`styles/typography/typography-scale.json`), and computed DOM element styles (`styles/component-styles/buttons-links.json`).

## 1. Typography System

### Font Families (`40` Loaded `@font-face` Declarations)

- **Display / Headline Stack (`--tatami-font-family-sans-neue-a/b/c`):**
  `"Die Grotesk", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"`
- **Body / UI Stack:**
  `NotionInter, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"`
- **Editorial Serif / Quote & CJK Fallbacks:** Present in CSS tokens (e.g., Marshall McLuhan footer quote in serif; `--tatami-font-family-fallback-serif-japanese`, `--tatami-font-family-fallback-serif-chinese-simplified`).

### Observed Type Scale (`1440×900` Desktop vs Tablet & Mobile)

| Element Role | Font Family | Desktop Size / Line Height | Weight | Tablet (`768px`) / Mobile (`390px`) | Color |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero `H1`** (`notionNeue` Global Title) | `"Die Grotesk"` | `80px / 80px` | `500` | `64px / 64px` (768px) -> `40px / 40px` (390px, 360px) | `rgba(0, 0, 0, 0.95)` |
| **Section `H2`** | `"Die Grotesk"` | `54px / 56px` | `500` | Scales down cleanly | `rgba(0, 0, 0, 0.95)` |
| **Mockup Embedded `H2`** (`Scaling your ambitions`) | `NotionInter` | `40px / 48px` | `750` | Scales proportionally | `oklch(0.2928 0.0018 106.84)` |
| **Sub-Feature `H3`** | `NotionInter` / Neue | `16px / 24px` | `500` | `16px / 24px` | `rgba(0, 0, 0, 0.898)` |
| **Body Copy / Descriptions** | `NotionInter` | `16px / 24px` | `400` | `16px / 24px` | `rgba(0, 0, 0, 0.95)` / `--tatami-color-gray-500` (`#78736f`) |

## 2. Color Palette & Observed `--tatami-*` Tokens

| Token / Usage | Hex / RGBA / OKLCH Value | Role |
| :--- | :--- | :--- |
| Page Canvas Background | `#ffffff` (`rgb(255, 255, 255)`) | Clean stark white primary marketing surface |
| Primary Ink | `rgba(0, 0, 0, 0.95)` / `#000000` | Headlines, active nav links, primary black pill CTAs |
| Secondary / Muted Ink | `rgba(0, 0, 0, 0.898)` / `#78736f` (`--tatami-color-gray-500`) / `#615d59` | Subheadings, body copy, footer category headers, muted nav metadata |
| Secondary Pill Surface | `#f6f5f4` (`rgb(246, 245, 244)`) (`--tatami-color-button-tertiary-background-hover`) | Secondary button (`Request a demo`), menu hover states, `/all-features` cards |
| Neutral Hover Surface | `#dfdcd9` (`--tatami-color-background-surface-neutral-hover`) | Hover state on secondary controls |
| Menu Button Surface | `#f9f9f8` (`--tatami-color-menu-button-background`) | Subtle warm off-white control fill |
| Classic Brand Accent Blue | `#097fe8` (`--tatami-color-card-accent`) | Classic Notion CTA buttons on `/pricing`, `/enterprise`, `/product/ai`, `/templates`, `/customers`, `/connections` |
| Soft Blue Tint | `#e6f3fe` (`--tatami-color-blue-200`) | Secondary Classic buttons (`Request a demo` on `/product/ai`, `Read our connections guide` on `/connections`, `Hire a consultant ->` card) |
| Semantic Accent Colors | `#ffad71` (orange-300), `#ffb5eb` (pink-300), `#14832b` (code string green), `#02093a` (agents deep blue-900) | Illustrations, Company OS category badges, announcement pills |
| Alpha Borders & Overlays | `#0000001a` (`--tatami-color-background-base-active`), `#0000008a` (`--tatami-color-alpha-black-500`) | Hairlines, divider borders, subtle card framing |

## 3. Radii, Elevation & Spacing System

- **Pill Radius (`notionNeue` buttons & links):** `9999.01px` (`height: 44px` for hero pills, `32px` for compact header `Try Notion` pill)
- **Classic Button Radius:** `6px`–`8px` (`--tatami-border-radius-700: 0.75rem` / `12px` for banners/cards; rounded containers `16px–24px` on showcase media)
- **Layout Grid Track:** CSS Grid subgrid `[full-start] 1fr [content-start] min(..., 1252px) [content-end] 1fr [full-end]`
- **Section Spacing Rhythm (`1440×900`):** Vertical gap between major sections on homepage = `160px` (`1472 -> 2167` ends, `+160 -> 2327`, ends `3083`, `+160 -> 3243`, ends `3944`, `+160 -> 4104`), footer top padding = `80px`, bottom padding = `24px`.
