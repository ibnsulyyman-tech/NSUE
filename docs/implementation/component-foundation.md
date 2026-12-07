# Phase 2 — Shared Component & Shell Foundation

## 1. Shared UI Primitives (`src/components/ui/`)

All 19 requested primitives + SVG asset wrapper are implemented cleanly with TypeScript types, accessible ARIA attributes, keyboard dismissal (`Escape`), and `--ds-*` token consumption:

- **Actions:** `Button` (`primary`, `secondary`, `ghost`, `outline`; `sm` `28px`, `md` `36px`, `lg` `44px`), `IconButton` (`xs` `20px`, `sm` `28px`, `md` `36px`) — [`Button.tsx`](../../src/components/ui/Button.tsx)
- **Form Inputs:** `Input` (with optional `leadingIcon`), `Textarea`, `Select` — [`FormControls.tsx`](../../src/components/ui/FormControls.tsx)
- **Selection:** `Checkbox`, `RadioGroup` (`segmented` pill & `inline` variants) — [`SelectionControls.tsx`](../../src/components/ui/SelectionControls.tsx)
- **Overlays:** `Tooltip`, `Popover` (outside-click & `Escape` dismiss), `Dropdown` (role `menu` / `menuitem`) — [`Overlay.tsx`](../../src/components/ui/Overlay.tsx)
- **Modals & Toasts:** `Modal` (`role="dialog"`, backdrop click & `Escape`), `ToastProvider` + `useToast` (`aria-live="polite"`) — [`Modal.tsx`](../../src/components/ui/Modal.tsx), [`Toast.tsx`](../../src/components/ui/Toast.tsx)
- **Disclosure:** `Tabs` (`underline` & `pill` variants), `Accordion` (`+` / `×` toggle) — [`Disclosure.tsx`](../../src/components/ui/Disclosure.tsx)
- **Display & Assets:** `Card`, `Badge`, `Avatar`, `Divider`, `Skeleton`, `NotionIcon` (renders verified SVG assets copied into `public/assets/icons/app/` and `public/assets/website/`) — [`Display.tsx`](../../src/components/ui/Display.tsx), [`NotionIcon.tsx`](../../src/components/ui/NotionIcon.tsx)

## 2. Public Website Shell (`src/components/public/`)

- **`AnnouncementBanner`**: Dismissible top strip (`Close banner` shifts `64px` sticky header to `top: 0px`).
- **`PublicHeader`**: `64px` sticky bar with `Product`, `How to`, `Enterprise` direct links, `Resources` 3-column floating mega-menu (`Notion for`, `Discover`, `Learn` + bottom utility bar), centered Notion N cube SVG, `Pricing`, `Request a demo`, `Log in`, `Try Notion`, plus `<= 1079px` full-height mobile drawer with nested `Resources` accordion.
- **`PublicFooter`**: `1252px` container with Notion lockup, Marshall McLuhan quote (hidden `<= 768px`), 4-column link grid, `Cookie settings` modal, and searchable 22-locale `LanguagePicker`.
- **`HomepageSections`**: Hero showcase stage (`hero-desktop-wallpaper.jpg`, `hero-ambitions-cover.jpg`, `Pause/Resume` animation button), Agents section, Context Brain section (`brain-thinking.mp4`), Customer workspace carousel (`<-` / `->`), and Final CTA.

## 3. Authenticated Workspace Shell (`src/components/workspace/`)

- **`WorkspaceShell`**: Manages `workspace-light` / `workspace-dark` state, keyboard shortcuts (`Ctrl+K` Search Modal, `Ctrl+\` Sidebar collapse, `Ctrl+Shift+L` Theme switch), and sidebar drag-resizing (`210px–420px`, `270px` default).
- **`WorkspaceSidebar`**: Workspace switcher dropdown, `Search or ask Ctrl+K`, `Home`/`Chat`/`Meetings` tabs, expandable `Private` tree with hover `+` / `...` actions, and mobile slide-over drawer at `< 768px`.
- **`WorkspaceTopbar`**: `44px` header with sidebar toggle, breadcrumbs, `Share` popover + `Copy link` toast, `Favorite` star toggle, Light/Dark theme switch, and `Actions (...)` menu (`Full width` toggle).
