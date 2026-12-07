# Notion Visual Design System

Measured directly from `https://app.notion.com/` via `getComputedStyle`, `:root` / `.notion-app-inner` CSS custom properties (`770` tokens in [light-theme-styles.json](../assets/other-public-assets/light-theme-styles.json)), and Dark Mode inspection ([dark-theme-css-vars.json](../assets/other-public-assets/dark-theme-css-vars.json)).

---

## 1. Typography

### Font Families
- **Default UI & Sans Stack:**
  `ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI Variable Display", "Segoe UI", Helvetica, "Apple Color Emoji", "Noto Sans Arabic", "Noto Sans Hebrew", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"`
- **Serif Page Style:** `Lyon-Text` (`400`, `600`, normal & italic; CJK fallback `Noto Serif SC` / `Noto Serif TC`)
- **Mono Page Style:** `iawriter-mono` (`400`, `600`, normal & italic)
- **Inline & Block Code Stack:**
  `SFMono-Regular, Menlo, Consolas, "PT Mono", "Liberation Mono", Courier, monospace`
- **Math Equations:** `KaTeX_Main`, `KaTeX_Math`, `KaTeX_AMS`, `KaTeX_Caligraphic`, `KaTeX_Fraktur`, `KaTeX_SansSerif`, `KaTeX_Script`, `KaTeX_Size1-4`, `KaTeX_Typewriter`
- **Additional Web Fonts Loaded/Declared:** `inter` (`400`, `500`, `600`, `700`), `Mcp-Caveat`, `permanent-marker` (see [fonts-manifest.json](../assets/fonts/fonts-manifest.json))

### Type Scale (Computed Values)
| Element / Role | Font Size | Weight | Line Height | Color (Light) |
|---|---|---|---|---|
| Page Title (`.notion-page-block`) | `40px` | `700` | `48px` (`1.2`) | `rgb(44, 44, 43)` (`#2c2c2b`) |
| Heading 1 (`.notion-header-block`) | `30px` | `600` | `39px` (`1.3`) | `rgb(44, 44, 43)` |
| Heading 2 (`.notion-sub_header-block`) | `24px` | `600` | `31.2px` (`1.3`) | `rgb(44, 44, 43)` |
| Heading 3 (`.notion-sub_sub_header-block`) | `20px` | `600` | `26px` (`1.3`) | `rgb(44, 44, 43)` |
| Body / List / Todo / Toggle / Quote / Callout | `16px` | `400` | `24px` (`1.5`) | `rgb(44, 44, 43)` |
| Sidebar Navigation Items | `16px` (`14px` UI rows) | `500` | `24px` | `rgb(95, 94, 89)` (`#5f5e59`) |
| Toolbar & Primary Button (`Share`, `New`) | `14px` | `400` / `500` | `16.8px` / `21px` | `#2c2c2b` / `#f3f9fd` |
| Code Block (`.notion-code-block`) | `13.6px` (`0.85em`) | `400` | `20.4px` (`1.5`) | `rgb(44, 44, 43)` |
| Inline Code | `13.6px` | `600` | `normal` | `rgb(207, 81, 72)` (`#cf5148`) on `rgba(33, 27, 23, 0.05)` |

---

## 2. Color System

### Core Light Theme Tokens (`.notion-light-theme`)
| Token | Value | Usage |
|---|---|---|
| `--c-bacPri` | `#fff` | Primary canvas & topbar background |
| `--c-bacSec` | `#f9f8f7` | Sidebar dock background |
| `--c-bacTer` | `#f0efed` | Tertiary surface / subtle fills |
| `--c-bacInt` | `#f4f3f3` | Interactive fill |
| `--c-popBac` | `#fff` | Popover / modal surface |
| `--c-codStiBloBac` / `--cd-codBloBac` | `#f7f6f3` | Code block background |
| `--c-texPri` | `#2c2c2b` | Primary text |
| `--c-texSec` | `#7d7a75` | Secondary / muted text |
| `--c-texTer` | `#a19e99` | Tertiary / placeholder text |
| `--c-texDis` | `#bcbab6` | Disabled text |
| `--c-borPri` | `#e6e5e3` | Primary hairline borders |
| `--c-borSec` | `#f0efed` | Secondary divider / sidebar right inset |
| `--c-borStr` | `#d4d3cf` | Strong input/card borders |
| `--c-bluBacAccPri` / `--c-palUiBlu600` | `#2783de` / `#2383e2` | Primary brand blue CTA & focus accent |
| `--c-bluButHovBac` | `#0077d4` | Primary blue button hover |
| `--c-bluButPreBac` | `#006bc7` | Primary blue button active/pressed |
| `--c-redTexSec` | `#cf5148` | Inline code / destructive accent |

### Dark Theme Observations (`.notion-dark-theme`)
- `.notion-app-inner` overrides canvas background to `rgb(25, 25, 25)` (`#191919`) and primary foreground text to `rgb(240, 239, 237)` (`#f0efed`), with elevated modal/sidebar contrast surfaces (captured visually in [dark-mode-to-do-list.png](../screenshots/settings/dark-mode-to-do-list.png)).

### Semantic Block & Pill Palette (10 Notion Colors)
Notion uses a uniform 10-color semantic family (`Gray`, `Brown`, `Orange`, `Yellow`, `Green`, `Blue`, `Purple`, `Pink`, `Red`, `Teal`), each with text (`*TexPri/Sec/Ter`), background (`*BacPri/Sec/Ter/Int`), border (`*BorPri/Sec/Str`), and icon (`*Ico*`) tokens in [light-theme-styles.json](../assets/other-public-assets/light-theme-styles.json).

---

## 3. Dimensions, Spacing, Radii & Elevation

| Element | Measured Values |
|---|---|
| **Sidebar Width** | `270px` default (resizable via separator) |
| **Topbar Height** | `44px` |
| **Page Content Width** | `720px` centered (default); `100%` (Full width toggle) |
| **Page Icon Box** | `78px × 78px` |
| **Toolbar Buttons** | Height `28px` (icon-only `28px × 28px`, `Share` `69px × 28px`, `New` split `44.6px × 28px` + `24px × 28px`) |
| **Database View Tabs** | Height `32px` |
| **Table Header / Rows** | Header height `36px`, default Name column `280px`, secondary columns `200px`, row height `37px` (List row `30px`) |
| **Button Padding** | `0px 8px` |
| **Block Padding (Quote / Callout / Code)** | `8px` (`pageContent` top padding `8px`) |
| **Inline Code Padding** | `2.72px 5.44px` (`0.2em 0.4em`), `border-radius: 4px` |
| **Corner Radii** | `4px` (inline code, small pills), `6px` (buttons, menu items, sidebar rows), `8px`–`12px` (cards, callouts, popovers), `50%` (FAB, avatars) |

### Shadows & Focus Rings
- **Small Elevation (`--c-shaOutSm`):** `0px 2px 4px 0px #0000000a, 0px 0px 0px 1px #2a1c0012`
- **Medium Elevation (`--c-shaOutMd`):** `0px 8px 12px 0px #19191907, 0px 2px 6px 0px #19191907, 0px 0px 0px 1px #2a1c0012`
- **Popover / Modal (`--c-shaMDPriOut`):** `0px 14px 28px -6px #0000001a, 0px 2px 4px -1px #0000000f, 0 0 0 1px #1c13011c`
- **Large Modal (`--c-shaOutLg`):** `0px 20px 24px 0px #1919190d, 0px 5px 8px 0px #19191907, 0px 0px 0px 1px #2a1c0012`
- **Focus Ring (`--c-focSha`):** `#2383e291 0px 0px 0px 1px inset, #2383e259 0px 0px 0px 2px`
- **Button Hover / Active Fill:** `--ca-butHovBac` (`#37352f0f`) / `--ca-butPreBac` (`#37352f29`)

## 4. Icons
- `39` crisp inline SVG icons extracted into [assets/icons/](../assets/icons/) (e.g., `sidebarLeft.svg`, `inbox.svg`, `compose.svg`, `sliders.svg`, `viewTable.svg`, `bookshelf.svg`, `questionMarkCircle.svg`, `ellipsis.svg`, `plus.svg`).
