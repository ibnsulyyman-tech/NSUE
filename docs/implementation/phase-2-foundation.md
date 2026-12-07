# Phase 2 — Project Foundation & Architecture Implementation

## 1. Pre-Implementation Audit & Reconciliations

- **Existing Repository State:** Prior to Phase 2, `c:\Users\kamar\NSUE` contained no `package.json`, `tsconfig.json`, or source code—only `docs/` (`12` Phase 1 architecture specs + NSUE context brief) and `reference-archive/` (`notion/` and `notion-website/`).
- **Archive Count Reconciliation (`149` vs `150`):**
  - During Phase 0B.1 verification, the disk script counted `149` files across `reference-archive/notion-website/` *immediately before* `reports/coverage-audit.md` was written.
  - After writing `coverage-audit.md`, the final verified count is **150 files** (`55` screenshots, `7` videos, `68` assets, `4` styles, `11` documentation files, `5` reports).
  - `reference-archive/notion/` (`139` files) and `docs/architecture/` (`12` files) remain untouched.

## 2. Technology Stack & Deviations from Phase 1

- **Framework & Styling:** Next.js `15.5.29` (App Router) + React `19.1.0` + TypeScript `5.8.3` (`strict: true`) + Tailwind CSS `4.1.8` (`@tailwindcss/postcss`) + Playwright `1.52.0`.
- **Intentional Phase 2 Scope Deferrals (vs Full Phase 1 Stack):**
  - Backend PostgreSQL / Supabase Auth, Tiptap/ProseMirror, `@dnd-kit`, `@tanstack/react-table`, and TanStack Query were **not installed** in Phase 2 because Phase 2 covers only the project foundation, isolated design systems, public/authenticated shells, shared UI primitives, and visual QA.

## 3. Project Structure & Experience Isolation

```text
src/
├── app/
│   ├── layout.tsx                        # Root HTML, Inter & JetBrains Mono fonts, ToastProvider
│   ├── (public)/                         # Public marketing route group (no workspace styles)
│   │   ├── page.tsx                      # / (notion-neue)
│   │   ├── pricing/page.tsx              # /pricing (classic-editorial)
│   │   └── product/dev/page.tsx          # /product/dev (developer-cobalt)
│   └── (workspace)/                      # Authenticated workspace route group
│       └── workspace/
│           ├── page.tsx                  # /workspace Home shell (workspace-light / workspace-dark)
│           └── [pageId]/page.tsx         # /workspace/[pageId] structural page canvas
├── components/
│   ├── ui/                               # 19 theme-aware shared primitives + NotionIcon
│   ├── public/                           # AnnouncementBanner, PublicHeader, PublicFooter, PublicShell, HomepageSections
│   └── workspace/                        # WorkspaceShell, WorkspaceSidebar, WorkspaceTopbar
├── lib/
│   ├── theme/theme-registry.ts           # Registry for all 5 isolated design systems
│   └── workspace/types.ts                # Generic domain-agnostic Workspace & Page tree types
└── styles/
    ├── globals.css
    └── themes/                           # 5 independent [data-design-system="..."] stylesheets
```

## 4. NSUE Compatibility

- **Zero NSUE Domain Hardcoding:** Core types, routes, sidebar trees, and UI primitives contain no NSUE-specific offices, financial registers, student records, union roles, or custom dashboards. NSUE will be modeled later on top of generic workspaces, pages, databases, and permissions.
