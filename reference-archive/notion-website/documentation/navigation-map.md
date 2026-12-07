# Notion Public Website Navigation Map

## 1. Top Announcement Banner

- **Position:** Above `<header>` at `top: 0` on initial page load (dismissible via `Close banner` button on far right).
- **Content Observed:** Black pill badge `"New"` (on `notionNeue` pages) or blue `"New"` badge (on Classic pages) + `"Introducing Notion Notetaker"` + `"Learn more ->"` link (`/product/notetaker`) + `×` dismiss icon (`button[aria-label="Close banner"]`).
- **Responsive Adaptation:** At `>= 1080px`, renders as a single centered horizontal strip; at `< 840px` (`768px`, `390px`, `360px`), wraps left-aligned into 2–3 compact lines (`New` pill -> title -> `Learn more ->`) with `×` pinned top-right.

## 2. Primary Sticky Header (`<header>` / `<nav aria-label="Main navigation">`)

- **Height & Sticky Behavior:** Fixed/sticky `height: 64px`, `position: sticky; top: 0px; z-index: 100`. Gains subtle hairline bottom border on scroll (`section-3-all-context-1440x900.png`).
- **3-Zone Horizontal Desktop Architecture (`>= 1080px`):**
  1. **Left Group:**
     - `Product` -> direct link `/product/all-features` (does NOT open a hover dropdown)
     - `How to` -> direct link `/a-new-shape-for-work` (does NOT open a hover dropdown)
     - `Enterprise` -> direct link `/enterprise` (does NOT open a hover dropdown)
     - `Resources v` -> expandable `<button aria-expanded="false|true">` triggering the mega-menu popover
  2. **Center Zone:** Centered standalone Notion `N` cube logo mark (`link "Notion homepage"` -> `/`).
  3. **Right Utility & CTA Group:**
     - `Pricing` (`/pricing`)
     - `Request a demo` (`/contact-sales`)
     - Circular User Profile / Login icon button (`/login?from=marketing...`)
     - Primary Pill CTA `Try Notion` (`/signup?from=marketing...`) — Solid black pill `#000000` on `notionNeue` homepage, soft light-gray `#f6f5f4` when inactive/mega-menu open on homepage, and Notion Blue `#097fe8` `6px–8px` rounded button on Classic subpages.

## 3. `Resources` Mega Menu Popover (Observed Click Behavior)

- **Trigger:** Clicking `Resources` (`button`) toggles pill background highlight around `"Resources ^"` and renders a floating white rounded card (`rounded-xl`, soft elevation shadow, subtle border) below the header (`screenshots/navigation/resources-mega-menu-open.png`).
- **Grid Structure (3 Columns + Bottom Utility Strip):**
  - **Column 1 — `Notion for` (Bold `~18px–20px` display items):** `Enterprise`, `Small businesses`, `Startups`, `Developers`
  - **Column 2 — `Discover`:** `What's New`, `Customer stories`, `Webinars`, `Templates`, `Consultants`, `Blog`
  - **Column 3 — `Learn`:** `Academy`, `Product tours`, `Help Center`
  - **Bottom Hairline Divider Bar:** Left Sparkle-box icon `"New: Agent can build forms. See what’s new ->"` (`/releases`) | Right Devices icon `"Download the Notion app ->"` (`/download`)

## 4. Mobile & Tablet Navigation Drawer (`<= 1079px`, verified at `768×1024`, `390×844`, `360×800`)

- **Collapsed Bar Layout (`64px` height):** Left Notion `N` cube mark | Right `Try Notion` pill + 3-bar hamburger button (`button[aria-label="Open navigation"]`).
- **Expanded Full-Screen Drawer Overlay (`screenshots/navigation/mobile-drawer-390x844.png`):**
  - Top bar preserves Notion `N` mark, `Try Notion` pill, and swaps hamburger -> `×` (`Close navigation`).
  - Vertical menu list (~28–32px bold sans labels): `Product`, `How to` (with light pill hover/active indicator), `Enterprise`, `Resources v` (expandable accordion), `Pricing`, `Download`.
  - Bottom docked action tray above hairline border: full-width black pill `Request a demo` stacked above light-gray pill `Log in`.

## 5. Marketplace Secondary Sub-Bar (Observed on `/templates` & `/connections`)

- Pages under Notion Marketplace include a secondary row below the main header: left `"Marketplace"` badge link + right bordered pill search input (`Search 70,000+ templates`).

## 6. Global Footer (`<footer role="contentinfo">`)

- **Desktop Layout:** `[content-start] 1252px [content-end]` subgrid (`padding: 80px 0 24px`).
  - **Left Brand Column:** Notion N + wordmark lockup (`/product`), editorial quote *“We shape our tools, and thereafter our tools shape us.” — Marshall McLuhan* (omitted on `< 840px` mobile/tablet layouts!).
  - **Right 4-Column Link Grid (`188.67px` equal tracks, `column-gap: 24px`):** `Product` (7 links incl. `Explore more ->`), `Resources` (6 links), `Company` (6 links), `Notion for` (4 links).
  - **Bottom Utility Row:** `© 2026 Notion Labs, Inc.`, `Cookie settings` button, and right-aligned pill dropdown button `English (US) v` opening an upward searchable 22-locale picker popover.
