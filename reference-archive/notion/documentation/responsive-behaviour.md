# Notion Responsive Behaviour

Observed layout and interaction adaptations across Desktop (`1440×900`), Laptop (`1280×800`), Tablet (`768×1024`), and Mobile (`390×844`).

---

## 1. Viewport Matrix
| Breakpoint / Viewport | Sidebar Behavior | Topbar & Header | Editor & Content Width | Database Views & Toolbar |
|---|---|---|---|---|
| **Desktop (`1440×900`)** | Persistent docked left (`270px` default, resizable) | Full `44px` bar: breadcrumbs, `Private`, `Share`, `Copy link`, `Favorite`, `Actions (...)` | Centered `720px` column inside `~1170px` main pane; right-edge TOC minimap visible | Inline view tabs (`Table`, `Board`, etc.) + full icon toolbar (`Filter`, `Sort`, `Automations`, `AI Autofill`, `Search`, `Fullscreen`, `Settings`) + blue split `New` button |
| **Laptop (`1280×800`)** | Persistent docked left (`270px`) | Full `44px` bar; long page titles gracefully ellipsize | Centered `720px` column inside `~1010px` main pane | Inline view tabs + full toolbar fit without wrapping |
| **Tablet (`768×1024`)** | Can remain docked (compressing main pane to `~498px`) or collapse to drawer (`Lock sidebar open` toggle in topbar) | `44px` bar; long titles wrap/truncate; `Share`, `Copy link`, `Favorite`, `Actions` remain accessible | Main content shrinks smoothly (`~450px` when sidebar open, full-width padded when collapsed) | View tabs collapse into a single dropdown pill (e.g. `To Do v`); toolbar simplifies to `Settings` slider icon + horizontal scroll on tables/lists |
| **Mobile (`390×844`)** | Auto-collapses or opens as overlay drawer (`≡` menu button in top-left); when forced open, takes `270px` leaving narrow strip | Compact `44px` bar: Hamburger `≡` / `Lock sidebar open`, truncated title + `Private`, `Share`, `Copy link`, `Favorite`, `...` | Full-width single column with horizontal padding; large `40px` title wraps cleanly | View tabs collapse to single pill dropdown (`To Do v`), toolbar collapses to `Settings` slider icon, right-side property columns clip/scroll horizontally, floating `ai` FAB remains anchored bottom-right |

## 2. Observed Responsive Patterns
1. **Database Toolbar Progressive Collapse:**
   - At wide widths (`>=1024px`), view tabs render horizontally alongside individual icon buttons (`Filter`, `Sort`, `Automations`, `AI Autofill`, `Search`, `Settings`) and the `New` split CTA.
   - At narrow widths (`<=768px`), view tabs collapse into a single dropdown pill (`<ActiveView> v`) and secondary toolbar buttons fold into the `Settings` popover trigger.
2. **Sidebar Drawer Behavior:**
   - Desktop uses persistent push layout with an inset vertical resize handle (`role="separator"`).
   - Tablet/Mobile uses collapsible drawer triggered from top-left `≡` (`Lock sidebar open`) and dismissed via `Close sidebar`.
3. **Cards & Grids:**
   - Home `Recently visited`, `Learn`, and `Featured templates` horizontal card tracks switch from multi-card visible rows on Desktop/Laptop to horizontally scrollable / narrower columns on Tablet/Mobile.
   - Gallery database view scales from multi-column grid on Desktop to 2-column / 1-column cards on narrower viewports.

## 3. Reference Screenshots
- Desktop (`1440×900`): [home-1440x900.png](../screenshots/desktop/home-1440x900.png)
- Laptop (`1280×800`): [home-laptop-1280x800.png](../screenshots/desktop/home-laptop-1280x800.png), [to-do-list-laptop-1280x800.png](../screenshots/desktop/to-do-list-laptop-1280x800.png)
- Tablet (`768×1024`): [home-tablet-768x1024.png](../screenshots/tablet/home-tablet-768x1024.png), [home-tablet-768x1024-collapsed.png](../screenshots/tablet/home-tablet-768x1024-collapsed.png), [to-do-list-tablet-768x1024.png](../screenshots/tablet/to-do-list-tablet-768x1024.png), [to-do-list-tablet-768x1024-collapsed.png](../screenshots/tablet/to-do-list-tablet-768x1024-collapsed.png)
- Mobile (`390×844`): [to-do-list-mobile-390x844.png](../screenshots/mobile/to-do-list-mobile-390x844.png), [to-do-list-mobile-390x844-sidebar-open.png](../screenshots/mobile/to-do-list-mobile-390x844-sidebar-open.png)
- Recording: [responsive-walkthrough.mp4](../recordings/responsive/responsive-walkthrough.mp4)
