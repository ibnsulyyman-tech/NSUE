# Notion Public Website Animation Inventory

> Observed live animations, viewport triggers, CSS `@keyframes` names, and embedded HTML5 video assets captured in `recordings/homepage/homepage-scroll-and-animations.mp4` and `recordings/animations/brain-and-hero-animations.mp4`.

## Summary of Stylesheet `@keyframes` (63 Total Detected)

### 1. Hero Product Showcase Choreography (`ppgYka_hero*`)

Mounted in Section 1 (`1252×783` wallpaper frame):
- **`ppgYka_heroEntrance` & `ppgYka_heroDockEntrance`:** Slides the macOS Notion application window and bottom app dock (`Finder`, `Safari`, `Notion`, `ChatGPT`, `Cursor`) smoothly into the frame.
- **`ppgYka_heroSidebarSlideIn` & `ppgYka_heroCoverSlideDown`:** Animates the Notion workspace sidebar (`Home`, `Documents: Scaling your ambitions`, `Databases: Usage information, Customer feedback`) and page gradient cover reveal.
- **`ppgYka_heroContentPush` & `ppgYka_heroContentResize`:** Dynamically reflows editor block layout as external AI/tool panels appear (`ChatGPT` floating desktop window overlay asking about customer info + ARR priority).
- **`ppgYka_heroDatabaseSlideIn`, `ppgYka_heroSpin`, `ppgYka_heroStatusFade`:** Simulates live connected database syncing (`Amplitude Sessions`, `Zendesk Customer Feedback` sync status counters & spinners).
- **`ppgYka_heroHighlight`, `ppgYka_heroCaretBlink`, `ppgYka_heroExit`:** Live inline AI highlighting, cursor blink, and clean loop reset (`Pause animation` button pauses loop).

### 2. Agents Ecosystem Orbit Choreography (`_43Sj-W_agents*`)

Mounted in Section 2 (`"Notion knows what your agents don’t."`, `top: 1472px`):
- **`_43Sj-W_agentsIconOrbit` & `_43Sj-W_agentsOrbitContact`:** Smooth circular orbital motion of third-party & AI icons (`ChatGPT`, `Cursor`, `Miro`, `Claude`, `Gmail`, `Linear`, `Box`, `Zendesk`) around the central `Acme HQ` database card.
- **`_43Sj-W_agentsNotificationEnter`:** Staggered spring entrance of two conversational speech bubbles anchored by circular agent avatars (`"Check the launch campaign..."`, `"Got it, the SMB messaging is too feature-heavy..."`).

### 3. Knowledge Brain & Company OS Pipeline (`_2OOSdq_brain*` + `<video>`)

Mounted in Section 3 (`"All your context, in one place."`, `top: 2327px`):
- **Trigger Behavior:** Uses intersection observer — before Section 3 enters viewport, source rows show `"Connecting..."` and Company OS cards show gray shimmer skeletons (`_2OOSdq_brainShimmer`, `ZqmVoq_nds-shimmer-sweep`); upon scrolling into view:
  - **`_2OOSdq_brainSourceFront` / `Middle` / `Back` / `Leaving`:** Cycles & stabilizes source connectors (`Slack 23,802 messages`, `Jira 1,100 issues`, `Zendesk 5,622 tickets`, `Salesforce 942 deals`, `Ramp`).
  - **Radial Dashed Line Particle Transfer:** Small colored packets travel along radial dashed SVG paths from sources into the central Notion face.
  - **Embedded HTML5 Video (`brain-thinking.mp4`):** `80×80px` circular Notion Brain avatar (`muted: true`, `poster: thinking.png`) animates blinking/thinking expression cleanly.
  - **`_2OOSdq_brainAwake`, `_2OOSdq_brainComplete`, `_2OOSdq_brainPlaceholderOut`, `_2OOSdq_brainIconIn`, `_2OOSdq_brainBarIn`:** Replaces Company OS skeleton blocks (`Engineering Tasks`, `Sales`, `Customer Support`, `Finance`) with crisp pastel category icon badges and synced database lines (`section-3-all-context-1440x900.png`).

### 4. Global Micro-Animations & Scroll Area Transitions

- **UI Utility Keyframes:** `fadeIn`, `fadeOut`, `scaleIn`, `scaleOut`, `popIn`, `rotate`, `hEM-lG_nds-loading-ring-spin`, `TGDafa_scroll-area-*`.
- **Sticky Navigation Chrome:** Subtle bottom divider fades/appears once document `scrollY > 0`.
- **Customer Carousel Track:** Smooth CSS transform slide (`transform: translateX(...)`) triggered by `<-` / `->` pagination controls.
- **Reduced Motion Support:** Explicit `@media (prefers-reduced-motion)` & `@media (prefers-reduced-motion: reduce)` rules present across stylesheets alongside manual per-section `Pause` buttons.
