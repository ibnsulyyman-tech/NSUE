# Phase 0B Implementation Observations (Public Marketing Site)

Key architectural & visual engineering takeaways to guide future implementation when connecting `www.notion.com` marketing routes to the `app.notion.com` workspace product (captured separately in `reference-archive/notion/`).

1. **Unified Brand Token Bridge (`--tatami-*` / `notionNeue`):**
   - Notion's newest marketing surfaces (`/`, `/product/all-features`, `/product/notetaker`, `/releases`) adopt `"Die Grotesk"` (`80px` / `54px`, weight `500`, `rgba(0,0,0,0.95)`) and high-contrast pure black pills (`9999px` radius, `#000000` primary, `#f6f5f4` secondary), replacing older `#097fe8` rounded-rect CTA styling (`8px` radius) still present on `/pricing`, `/enterprise`, `/product/ai`, `/templates`.
   - When implementing our reconstructed app's public shell, standardizing header/CTA components via a clean theme token map avoids jarring style jumps when navigating between Home and Pricing/Enterprise.

2. **Grid Subgrid Architecture (`1252px` Content Track):**
   - Sections use CSS Grid `[full-start] 1fr [content-start] min(..., 1252px) [content-end] 1fr [full-end]`. This enables alternating full-bleed background strips or horizontal carousels (Customer Stories extending to viewport right edge) while keeping headlines, 3-column copy grids, and footer columns pixel-aligned at `1252px`.

3. **Intersection-Driven Progressive Showcase Animations:**
   - Complex diagrams (`Section 2: Orbiting Agents`, `Section 3: Brain -> Company OS`) pair skeleton/connecting shimmer states (`_2OOSdq_brainShimmer`, `ZqmVoq_nds-shimmer-sweep`) with viewport-triggered completion animations, an inline muted `80×80px` `.mp4` avatar (`brain-thinking.mp4`), explicit `Pause` buttons, and `@media (prefers-reduced-motion: reduce)` fallbacks.

4. **Navigation Simplicity Above the Fold:**
   - Unlike heavy multi-dropdown enterprise navbars, Notion keeps `Product`, `How to`, and `Enterprise` as fast direct links and consolidates segment/resource/learning links cleanly inside a single `Resources v` 3-column mega menu — collapsing cleanly at `< 1080px` into a `100dvh` drawer with sticky bottom actions (`Request a demo`, `Log in`).

5. **Interactive Pricing Architecture:**
   - Separates plans into two paired categories (`Essentials`: Free `$0`, Plus `$10/$12` | `AI Workspace`: Business `$20/$24` Recommended, Enterprise Custom) with synchronized billing radio pill state, AI credits copy (`1,500 Standard` / `500 Select credits`), matrix comparison table, and 18 accessible `<details>/<summary>` FAQs.

6. **Privacy & Legal Clean-Room Boundaries:**
   - Replace proprietary third-party customer photos/logos (`OpenAI`, `Figma`, `Ramp`, `Cursor`, `A24`, etc.) and licensed `"Die Grotesk"` webfont binaries with open-license equivalents (e.g., `Inter` / `Space Grotesk` / custom vectors) in implementation while preserving the measured typography scale, spacing (`160px` vertical cadence), and interaction mechanics documented in this archive.
