# Notion Public Website Asset Inventory

All assets captured here are publicly served files referenced directly by `https://www.notion.com/`. Provenance URLs and exact file sizes are recorded in JSON manifests inside `assets/manifests/`.

## 1. Archive Asset Totals

| Category | Directory | Count | Highlights |
| :--- | :--- | :--- | :--- |
| **Logos** | `assets/logos/` | `10` | `customer-openai.svg`, `customer-a24.svg`, `customer-figma.svg`, `customer-ramp.svg`, `customer-cursor.svg`, `customer-vercel.svg`, plus 4 inline Notion/wordmark SVGs (`svg-02.svg`, `svg-08.svg`, `svg-32.svg`, `svg-34.svg`) |
| **Icons** | `assets/icons/` | `47` | 42 extracted inline UI SVGs (`svg-00.svg` .. `svg-44.svg`) + `workspace-icon.svg`, `app-amplitude.svg`, `app-claude-round-dark.svg`, `app-chatgpt-round-light.svg`, `app-muse-round.svg` |
| **Illustrations** | `assets/illustrations/` | `3` | `brain-thinking-poster.png`, `collaborator-1.svg`, `collaborator-2.svg` |
| **Images** | `assets/images/` | `2` | `hero-desktop-wallpaper.jpg`, `hero-ambitions-cover.jpg` |
| **Videos** | `assets/videos/` | `1` | `brain-thinking.mp4` (`https://www.notion.com/front-static/pages/product/dollywood/brain/thinking.mp4`) |
| **Fonts** | `assets/fonts/` | `1` manifest | `fonts-manifest.json` (`40` `@font-face` declarations covering `"Die Grotesk"` & `"NotionInter"`) |
| **Manifests** | `assets/manifests/` | `5` JSON manifests | `master-url-inventory.json` (`264` URLs), `homepage-dom-extract.json` (`88` img descriptors, `64` links), `page-all-features.json` (`234` URLs), `inline-svgs-manifest.json` (`45` inline SVGs), `downloaded-assets-manifest.json` (`17/17` downloaded) |

## 2. Screen Recordings (`recordings/`) — 7 Verified `.mp4` Captures

1. `recordings/homepage/homepage-scroll-and-animations.mp4` — Full `1440×900` vertical scroll & trigger sequence across Hero, Agents Orbit, Brain/Company OS, and Customer Carousel.
2. `recordings/animations/brain-and-hero-animations.mp4` — Dedicated close-up playback of Hero workspace animation & Section 3 Brain/Company OS synchronization.
3. `recordings/navigation/nav-menus.mp4` — Top nav hover checks (`Product`, `How to`, `Enterprise`) + clicking `Resources` to open/close the 3-column mega-menu popover.
4. `recordings/interactions/carousel-and-language.mp4` — Customer workspace `->` carousel pagination & Footer Language Picker dialog interaction.
5. `recordings/interactions/pricing-billing-and-faq.mp4` — `/pricing` billing toggle (`Pay yearly` -> `Pay monthly`) + expanding FAQ disclosure panels.
6. `recordings/page-walkthroughs/customers-walkthrough.mp4` — `/customers` hub walkthrough transitioning into `/customers/openai` case study.
7. `recordings/responsive/responsive-marketing-walkthrough.mp4` — Viewport transition sweep (`1440×900` -> `1280×800` -> `768×1024` -> `390×844` + mobile nav drawer -> `360×800`).

## 3. Licensing & Clean-Room Rebuild Note

- All brand logos (`Notion`, `OpenAI`, `Figma`, `Ramp`, `Cursor`, `A24`, `Vercel`, etc.) and third-party app icons belong to their respective owners and are archived here **strictly for Phase 0B visual reference**. When building a clean-room Notion reconstruction, replace proprietary third-party marks with generic or custom vector artwork.
