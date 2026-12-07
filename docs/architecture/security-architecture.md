# Security & Permissions Architecture

Defense-in-depth security model guaranteeing strict multi-tenant workspace isolation, fine-grained page/database authorization, safe file access, and verifiable audit trails.

---

## 1. Security Invariants
1. **Zero Cross-Workspace Leakage:** No authenticated user can ever read, search, link, or mutate data in a workspace where they lack an active `workspace_members` row (except explicitly published `public_web` pages).
2. **Server-Side & Database Enforcement:** Permissions are enforced **both** in server API handlers/actions **and** inside PostgreSQL Row-Level Security (RLS) policies. Client UI hiding is never treated as security.
3. **No Exposed Credentials:** Session tokens live in `HttpOnly`, `Secure`, `SameSite=Lax` cookies; secrets never appear in `localStorage`, URLs, logs, or reference exports.

---

## 2. Authentication & Session Lifecycle
- **Providers:** Email/password (Argon2id/bcrypt via Auth provider), Magic Link, Google OAuth (extendable to SAML SSO post-MVP).
- **Sessions:** Short-lived JWT access token + rotating refresh token managed in HTTP-only cookies; server resolves `user_id` before issuing database queries with the user's RLS context.
- **Account Switching:** Supports multiple sessions only via explicit re-authentication; switching workspaces re-validates membership in the target `workspace_id`.

---

## 3. Role & Access Control Model

### Workspace Roles (`workspace_members.role`)
| Role | Capabilities |
|---|---|
| **`owner`** | Full workspace control, billing/plan, delete workspace, transfer ownership, manage admins |
| **`admin`** | Manage workspace settings, invite/remove members, manage allowed email domains, view audit logs |
| **`member`** | Create/edit workspace pages & databases where permitted; manage own `Private` root pages |
| **`guest`** | External collaborator invited to specific `Shared` pages/databases only; **cannot** view workspace-wide directory or root workspace pages unless explicitly shared |

### Page & Database Access Levels (`permissions.role`)
- **`full_access`**: View, edit, comment, manage sharing/permissions, delete/restore, lock/unlock.
- **`can_edit`**: View, edit content/properties, comment; cannot change sharing settings or delete workspace-owned root pages without permission.
- **`can_comment`**: View + add/reply to comments; cannot edit blocks or database properties.
- **`can_view`**: Read-only view; cannot edit or comment.

---

## 4. Private vs Shared Spaces & Inheritance Rules

1. **Private Root Pages (`visibility = 'private'`):**
   - Visible **only** to `created_by` (and users explicitly invited in `permissions`). Even workspace `admin`s cannot silently read another member's `Private` pages unless shared.
2. **Workspace / Shared Pages (`visibility = 'workspace' | 'shared_explicit'`):**
   - Child pages inherit effective permissions from their nearest ancestor unless an explicit `permissions` override or `visibility = 'private'` break-inheritance rule is set on the child.
3. **Top-Level Isolation Pattern (Critical for NSUE Offices & Restricted Registers):**
   - Creating sensitive pages (e.g., Finance, Student Enquiries, Individual Executive Offices) as **top-level pages** with `visibility = 'shared_explicit'` ensures sharing a general Headquarters page never leaks sensitive sub-pages.
4. **Linked Database Views & Granular Access:**
   - Unlike naive client filtering, RLS checks `can_view(auth.uid(), 'database', database_id)` **and** optional view/row predicates (`permissions` on `database` or row `page_id`). If a user views a Linked View on an authorized page, they only receive records they are authorized to read; restricted source records are filtered out on the server.

---

## 5. Invitations, File Security, API & Audit Logs

- **Invitations:** Cryptographically random 256-bit token stored as SHA-256 `token_hash` in `invitations` with `expires_at` (e.g. 7 days), single-use `accepted_at`, and email-match verification (or domain allowlist check).
- **File Access Control:**
  - Uploads request a server-authorized presigned PUT URL (enforcing max file size & allowed MIME types; SVG uploads sanitized or served with `Content-Disposition: attachment` / `CSP: sandbox` to prevent stored XSS).
  - Downloads go through `/api/files/[fileId]` which checks `can_view(user, page_id)` before issuing a short-lived (60s) signed storage URL.
- **API Authorization & Input Validation:**
  - Every Server Action / Route Handler validates inputs with **Zod**, derives `actor_id` from session (never trusting body `user_id`), verifies workspace membership + resource ACL, and executes inside RLS-scoped Postgres transactions.
  - Embeds & Web Bookmarks: Server-side OpenGraph fetchers block private/loopback IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`) to prevent **SSRF**. User-provided embeds render in sandboxed `<iframe sandbox="allow-scripts allow-same-origin allow-popups">` with strict CSP.
- **Audit Logs (`activity_logs`):** Append-only records for sensitive actions: `workspace.settings_updated`, `member.invited`, `member.role_changed`, `page.shared`, `page.published`, `page.deleted`, `page.restored`, `export.requested`, `permission.changed`.
