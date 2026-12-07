# NSUE Production Launch Readiness Audit

**Date:** 2026-12-04  
**Target Supabase Project:** `mtqzvjshhtrsbcdxzebc` (`eu-central-1`, PostgreSQL 17, `ACTIVE_HEALTHY`)

---

## 1. Current State Summary

### What Works Today
- **Next.js 15 + TypeScript:** `npx tsc --noEmit` passes with 0 errors.
- **Supabase Backend:** 20 `public.*` tables with RLS enabled, 2 storage buckets (`nsue-attachments` private, `nsue-public-media` public), and `executive_assignments` + `pages` + `databases` seeded.
- **Executive Workspace (`/workspace`):** Authentication via `/workspace/login`, automatic executive assignment claiming (`claim_executive_assignment`), 9 isolated executive offices, oversight dashboards, and `ProPublishingStudio` on the PRO office page.
- **Public Pages:** `/`, `/events`, `/news`, `/blog`, `/help`, `/contact`, `/donate`, `/docs`, `/pricing`, `/product/dev` all render inside `PublicShell`.

### Critical Gaps & Incomplete Features
1. **CMS Gaps (`ProPublishingStudio` & Schema):**
   - No **Edit** capability for existing posts (only create, toggle publish, delete).
   - No **Draft** save workflow, **Preview** before publishing, **Scheduled publication** (start/end dates), **Slugs**, **SEO metadata** (title/description/OG image), **Tags**, **Author attribution**, or **Search/Filter/Sort** in the CMS.
   - **News vs. Blog conflation:** `/news` and `/blog` both query `kind = 'blog'` from `/api/public/news`. No distinct `news` kind or individual detail pages (`/news/[slug]`, `/blog/[slug]`, `/events/[slug]`, `/help/[slug]`).
   - **Homepage & Navigation CMS:** `HomepageSections.tsx`, `PublicHeader.tsx`, and `PublicFooter.tsx` are hardcoded. `PublicHeader.tsx` still contains Notion placeholder links (`Enterprise`, `Small businesses`, `Startups`, `Templates`, `Consultants`, `Academy`, `Product tours`, `New: Agent can build forms`).
   - **Upload validation:** `ProPublishingStudio.tsx` lacks client/server file type and size validation.
2. **Public Website Gaps:**
   - `/contact`: Hardcoded placeholder phone `+20 100 000 0000` and hardcoded `EXECUTIVES` list with generic labels (`Education Secretary 1`, `Social Secretary`).
   - `/donate`: Submit button is disabled; FAQs state payment/receipt/officer details are "soon".
   - `/events`: Uses `NOTION_EVENTS_HTML` string replacement and `#register-<id>` dead anchor links instead of working event detail/registration.
   - `/` (`HomepageSections.tsx`): Contains Notion showcase card remnants (`Product & Launch`, `Creative Studio`, `Design Systems`, `Engineering`) and `"Request a demo"` CTA.
3. **Security & Database Gaps:**
   - **Supabase Security Advisor:** 17 `SECURITY DEFINER` functions in `public` are executable by `anon` (`0028_anon_security_definer_function_executable`). `auth_leaked_password_protection` is disabled.
   - `/api/admin/migrate-nsue` only checks `if (!user)` instead of `is_general_secretary`.
   - `/api/workspace` (`server-store.ts`) is an unauthenticated legacy dev-store fallback.
   - Live `public_posts` contains a test garbage record (`"gvuhbnjmk,l"`, id `f0ac29c1-39de-48f8-8533-7bbd218e4729`).
4. **SEO & Tooling Gaps:**
   - Missing `sitemap.ts`, `robots.ts`, per-page metadata, Open Graph/Twitter tags, structured data, and `noindex` for `/workspace`.
   - `next lint` is unconfigured (prompts interactively).
