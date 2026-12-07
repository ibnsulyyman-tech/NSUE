# Notion Public Website Page Layout Specifications

Exact measured dimensions, CSS Grid tracks, container widths, and vertical cadence (`styles/layouts/homepage-layout-metrics.json` & `assets/manifests/homepage-dom-extract.json`).

## 1. Global Grid System (`notionNeue` Marketing Layout)

Every major section (`<section>`) and Footer container uses CSS Grid with named full-bleed & content tracks (`1440px` reference viewport; `1425px` inner scrollbar-adjusted width):

```css
display: grid;
grid-template-columns: [full-start] 86.3636px [content-start] 1252px [content-end] 86.3636px [full-end];
padding: 0px;
```

- **Max Content Column Width:** `1252px` centered (`~86.36px` outer gutters at `1440px`).
- **Header Container:** `height: 64px`, `position: sticky; top: 0px; z-index: 100;`, centered Notion N cube with symmetric left/right flex nav groups.

## 2. Homepage Vertical Section Cadence (`scrollHeight: 4821px` at `1440×900`)

| Band | Vertical Offset (`top`) | Height | Layout Structure | Key Metrics |
| :--- | :--- | :--- | :--- | :--- |
| **Announcement + Sticky Nav + Hero Stage** | `0px – 1472px` | `~1472px` | Centered stacked Display H1 (`1204×149` box, `80px/80px`), 1-line subtitle, dual pill CTAs (`gap: ~12px`), followed by full `1252×783` animated showcase frame | Hero wallpaper `1252×783`, pill height `44px`, CTA radius `9999px` |
| **Section 2: "Notion knows what your agents don’t."** | `1472px – 2167px` | `695px` | Centered H2 (`54px/56px`), central interactive `Acme HQ` canvas surrounded by radial app orbit icons + speech toast overlays, bottom **3-column feature row** | `160px` bottom section gap (`2167 -> 2327`) |
| **Section 3: "All your context, in one place."** | `2327px – 3083px` | `756px` | Left-aligned H2 (`54px/56px`), top **3-column feature row**, below is **3-zone horizontal pipeline** (left 5 stacked connector cards -> center `80×80` Notion Brain video + radial dashed SVG lines -> right `"Company OS"` 2×2 domain card) | `160px` bottom section gap (`3083 -> 3243`) |
| **Section 4: "The smartest teams already work this way."** | `3243px – 3944px` | `701px` | Header bar: Left H2 (`54px/56px`) + Right `"How they work"` black pill CTA; full-bleed horizontal carousel of `400×550px` customer cards + bottom-right `<-` `->` circular nav buttons | `160px` bottom section gap (`3944 -> 4104`) |
| **Section 5: "Join the new way of working."** | `4104px – 4265px` | `161px` (+ footer padding gap) | Centered H2 (`54px–80px`) + dual pill CTAs (`Get Notion free`, `Request a demo`) | Precedes footer |
| **Global Footer** | `4426px – 4821px` | `395px` | `padding: 80px 0px 24px`, 2-zone `[content-start 1252px]`: left Brand + Marshall McLuhan quote; right 4-col grid (`188.67px` × 4, `gap: 80px 24px`) + bottom legal/cookie/language row | `row-gap: 80px`, `column-gap: 24px` |

## 3. Classic Subpage Templates (`/pricing`, `/product/ai`, `/enterprise`, `/templates`, `/contact-sales`)

- **`/product/ai`, `/enterprise`:** Two-column `50/50` or `55/45` split above-the-fold hero (`H1` + copy + blue CTAs left, vector/editorial artwork right) followed by horizontal logo strip (`"Trusted by teams at ..."`), stacked feature sections, security/compliance badge grid, and Q&A.
- **`/pricing`:** Centered `H1` + inline 5-logo row, segmented billing toggle + right `"Price in USD"`, two paired `2-column` tier cards side by side (`Free` + `Plus*` | `Business` + `Enterprise*`), customer pull-quote, Notion Credits strip, multi-column sticky/structured comparison table (`Plans and features`), and single-column `Questions & answers` accordion.
- **`/templates` & `/connections`:** Top secondary Marketplace search bar, `4×2` category card grid (`Get things done ->` ...), and multi-column template/connector preview carousels (`Recommended`, `Featured`, category bands).
- **`/customers/openai`:** Edge-to-edge 50/50 split hero (`#fdf5e2` cream left panel with partner lockup + H1, full-bleed editorial media right) transitioning into single-column editorial reading measure below.
