# NSUE Backend Endpoints & Data Contracts

This document tracks all backend API endpoints and Supabase tables/RPCs feeding the NSUE public website and executive `/workspace`.

---

## 1. Public Website Endpoints

### `GET /api/public/news`
- **Source:** [route.ts](file:///c:/Users/kamar/NSUE/src/app/api/public/news/route.ts) → `public.public_posts` (`kind = 'blog'`, `is_published = true`)
- **Consumed by:** `/news` ([page.tsx](file:///c:/Users/kamar/NSUE/src/app/(public)/news/page.tsx))
- **Response Shape:**
  ```json
  {
    "hero": {
      "title": "What’s New",
      "subtitle": "Latest updates, releases, and improvements about the union.",
      "illustration": "/assets/news/0-releases-illustration.png",
      "followLabel": "Follow @nsue_egypt",
      "followUrl": "https://twitter.com/nsue_egypt"
    },
    "releases": [
      {
        "id": "uuid",
        "title": "Release headline",
        "tagline": "Bold summary / lead sentence",
        "body": "Full release description",
        "image_url": "/assets/events/... or https://youtube.com/watch?v=...",
        "media_type": "image | illustration | youtube",
        "external_url": "https://youtube.com/... | https://instagram.com/... | /events",
        "category": "Union Infrastructure | Welfare | Media & Sports | Announcements",
        "published_at": "ISO-8601 timestamp"
      }
    ]
  }
  ```

### Top Announcement Ribbon (`public.public_site_settings`)
- **Consumed by:** [AnnouncementBanner.tsx](file:///c:/Users/kamar/NSUE/src/components/public/AnnouncementBanner.tsx)
- **Fields:** `banner_enabled`, `banner_badge`, `banner_text`, `banner_link_label`, `banner_link_href`

### Events & Sessions (`public.public_posts`, `kind = 'event'`)
- **Consumed by:** `/events` ([page.tsx](file:///c:/Users/kamar/NSUE/src/app/(public)/events/page.tsx))
- **Categories:**
  - `category = 'Up Next'` → One-off upcoming events
  - `category = 'Session'` → Long-duration recurring sessions / hobby & skill classes
- **Fields:** `title`, `tagline`, `body`, `image_url`, `event_date` (or duration/schedule), `location`, `is_published`, `published_at`

### Help Articles (`public.public_posts`, `kind = 'help'`)
- **Consumed by:** `/help` ([page.tsx](file:///c:/Users/kamar/NSUE/src/app/(public)/help/page.tsx))

### Public Media Storage (`nsue-public-media` bucket)
- Public-read Supabase Storage bucket for uploaded event & news photos. Write access restricted via `can_publish_public_website(workspace_id)`.

---

## 2. Executive Workspace Endpoints (`/workspace`)

### `GET /api/admin/executives?workspaceId=<uuid>` & `POST /api/admin/executives`
- **Source:** [route.ts](file:///c:/Users/kamar/NSUE/src/app/api/admin/executives/route.ts)
- **Auth:** General Secretary only (`public.is_general_secretary(workspace_id)`)
- **Actions:** `invite` (provisions confirmed Supabase Auth user with email + password via `provision_nsue_executive()` RPC and sends email via Resend if configured), `reassign`, `setActive`, `remove`.

### `POST /api/admin/migrate-nsue`
- **Source:** [route.ts](file:///c:/Users/kamar/NSUE/src/app/api/admin/migrate-nsue/route.ts)
- **Purpose:** Seeds the canonical NSUE workspace hierarchy, 13 databases, 83 views, and 11 executive profiles.

### Supabase RPCs
- `claim_executive_assignment()` — Links authenticated executive on `/workspace` entry.
- `list_nsue_office_directory(ws_id)` — Returns all 9 Executive Offices with per-user `has_access`.
- `get_nsue_finance_transparency_summary(ws_id)` — Returns aggregated income/spent totals per category for HQ without exposing raw ledgers.
- `can_publish_public_website(ws_id)` — Authorizes PRO 1/2, President, Vice President, and General Secretary to publish to `public_site_settings` and `public_posts`.
