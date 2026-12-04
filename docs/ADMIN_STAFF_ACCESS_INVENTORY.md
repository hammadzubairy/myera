# Admin / Clinic Staff Access Inventory

> **Mode:** READ-ONLY validation (no code changes made during this audit).  
> **Purpose:** Exact inventory of what a user with `role = admin` can see or do with members’ data — for the Privacy Policy “Clinic staff” section.  
> **Date:** December 5, 2026

**How access works:** The Vite admin app signs in with the **anon** Supabase client (`apps/admin/src/lib/supabase.ts:8-11`), then calls the API with the user JWT (`apps/admin/src/lib/api.ts:8-14`). Every `/admin/*` handler uses **`getAdminClient()` = service role**, which **bypasses RLS** (`apps/api/src/supabase.ts:6-15`; `apps/api/src/routes/admin.ts:15` + each route). Direct browser queries as an admin user are limited by normal RLS (almost entirely “own row only”), except `account_deletion_requests` SELECT via `is_admin()`.

---

## Screens in `apps/admin` (single file: `App.tsx`)

| Tab | UI shows (member-related) | Does **not** show |
|---|---|---|
| Login | Email/password only (`App.tsx:38-94`) | MFA |
| Reported posts | Report reasons, community name, **post body**; Remove/Keep (`App.tsx:177-218`) | Author name/email, photos, tracking data |
| Announcements | Announcement title/body/audience (staff content) (`App.tsx:280-371`) | Member PII |
| Members | **full_name, email**, community name, role, suspended status; Suspend / move community (`App.tsx:418-472`) | Gender (fetched but not rendered), photo, height/weights, doses, food, progress photos, push tokens |
| All posts | Community, body, “Contains media” flag, created_at; Remove/Restore (`App.tsx:523-599`) | Author name, rendered images, comments |
| Community changes | **full_name or email**, from→to community (`App.tsx:633-660`) | Tracking data |
| Deletion requests | **email**, optional **note**, created_at; Mark completed (`App.tsx:698-731`) | Health data |

---

## A. Data type visibility

| Data type | Visible to admin in UI? | Readable via `/admin` API? | Readable via RLS (direct Supabase as admin JWT)? | Evidence |
|---|---|---|---|---|
| Name (`full_name`) | **Yes** (Members; Changes) | **Yes** | **No** (other members) | UI `App.tsx:438,645`; API `admin.ts:183-184`, `243`; RLS `profiles_select_own` `day1_foundation.sql:203` |
| Email | **Yes** (Members; Changes; Deletions) | **Yes** | **No** (other members’ profiles) | `App.tsx:439,645,713`; `admin.ts:184,243,159` (`select('*')` on deletion requests) |
| Gender | **No** (not in table columns) | **Yes** (returned on `/members`) | **No** (other members) | API `admin.ts:184`; UI columns `App.tsx:427-432` omit gender; RLS `:203` |
| Profile photo | **No** | **No** | **No** | Members select omits `photo_url` (`admin.ts:183-184`); no admin photo route |
| Height / start/current/goal weight | **No** | **No** | **No** | Not in any admin `select`; own-only profiles RLS |
| Dose logs | **No** | **No** | **No** | No admin route; RLS `dose_logs_own` `day1_foundation.sql:208` |
| Dose regimens | **No** | **No** | **No** | Same; `dose_regimens_own` `:207` |
| Injection schedules | **No** | **No** | **No** | No admin route; `injection_schedules_own` `20261028000000_injection_schedules.sql:21-22` |
| Weight logs | **No** | **No** | **No** | `weight_logs_own` `:209` |
| Measurements | **No** | **No** | **No** | `measurement_logs_own` `:215-216` |
| Food logs | **No** | **No** | **No** | `food_logs_own` `day2_photos_food_community.sql:122-123` |
| Progress photos (private) | **No** | **No** | **No** | No `/admin` photos route; `progress_photos_own` `day2…sql:119-120`; no admin `signedDeliveryUrl` |
| Community posts (body, media URLs, author_id) | **Yes** (body; media only as “Contains media”) | **Yes** | **Only same-community posts** (like a member), not all communities | UI `App.tsx:565-569`; API `admin.ts:94-95`; RLS `community_posts_same_community` `day2…sql:125-132` |
| Comments | **No** | **No** | **Same-community only** (member-level) | No admin comments route; RLS `post_comments_same_community` `day2…sql:168-176` |
| Reports | **Yes** (reasons + reported post body) | **Yes** | **Own reports only** | UI `App.tsx:196-198`; API `admin.ts:21-22`; RLS `post_reports_select_own` `day2…sql:203-204` |
| Deletion requests | **Yes** (email, note, date) | **Yes** (`select('*')`) | **SELECT yes** via `is_admin()`; no UPDATE/DELETE policy | UI `App.tsx:713-716`; API `admin.ts:158-159`; RLS `store_readiness_hardening.sql:88-90` |
| Push tokens | **No** | **No** | **No** | No admin route; `push_tokens_own` `day1…sql:218-219` |
| Notification prefs / announcement reads | **No** | **No** | **Own only** | No admin member-prefs route |

### Specific RLS answer

An admin **cannot** read other members’ `dose_logs`, `dose_regimens`, `weight_logs`, `measurement_logs`, `food_logs`, `progress_photos`, or `injection_schedules` through the Supabase client under RLS. Those tables only have **own-user** policies; there is **no** `is_admin()` policy on them. The only `is_admin()` table policy is **SELECT** on `account_deletion_requests` (`supabase/migrations/20261204000000_store_readiness_hardening.sql:88-90`).

---

## B. Admin actions on member accounts

| Action | Evidence |
|---|---|
| Sign in (email/password); require `profiles.role = 'admin'` | `App.tsx:49`; `apps/api/src/middleware/auth.ts:58-70` |
| Review open post reports; **Remove** (takedown + destroy Cloudinary post media) or **Keep** | `App.tsx:162-174`; `admin.ts:44-85` |
| Browse posts by community; **Remove + delete images** or **Restore** | `App.tsx:502-514,574-595`; `admin.ts:115-153` |
| **Suspend / unsuspend** member (`profiles.suspended_at`) | `App.tsx:394-404`; `admin.ts:193-204` |
| **Move** member to Women/Men community | `App.tsx:406-416`; `admin.ts:207-222` |
| Approve/reject **community change** requests (updates `profiles.community_id` if approved) | `App.tsx:621-630`; `admin.ts:261-288` |
| Create/publish **announcements** (optional push) | `App.tsx:250-267,355-360`; `admin.ts:301-344` |
| Mark web **deletion request** completed (does **not** itself delete the auth user) | `App.tsx:683-695,701-703`; `admin.ts:167-177` |
| Soft-fields stamped: `reviewed_by`, `processed_by`, `removed_by` | `admin.ts:61,76,136,173` |

**Not available:** delete account from admin UI, view/edit dose/weight/food/progress data, read push tokens, moderate comments, open private progress photos.

---

## C. Privacy Policy paragraph (paste-ready)

Clinic staff who are granted an admin account can use a separate web console to moderate community content and handle account support. Through that console they can see members’ display names and email addresses, community assignment, account role and suspension status; open post reports and post text (and whether a post has media); and see web account-deletion request emails and optional notes. They can remove or restore community posts (including deleting images attached to those posts), suspend or unsuspend accounts, move a member between the women’s and men’s communities, decide community-change requests, publish announcements, and mark deletion requests as completed. Clinic staff cannot view members’ private tracking data in the admin console—including dose regimens and dose logs, injection schedules, weight and body-measurement logs, food logs, calorie goals, private progress photos, profile photos, push notification tokens, or comments—except insofar as a member has chosen to put information into a community post. Admin access is enforced by role checks on the API; private health tables remain restricted to each member under database policies and are not exposed on admin endpoints.

---

## D. Broader-than-needed flags

1. **`gender` returned on `GET /admin/members` but unused in UI** — `admin.ts:184` vs `App.tsx:427-432`. Extra sensitive field in the API response for suspend/move workflows.
2. **`GET /admin/posts` returns raw `photo_urls` / `before_url` / `after_url`** — `admin.ts:94-95` — even though the UI only shows “Contains media” (`App.tsx:566-569`). URLs are in the JSON; they are **not** re-signed via `signedDeliveryUrl` (unlike the member community feed). Risk depends on whether stored URLs still work; private **progress_photos** are still not listed.
3. **Browse-all-posts (not only reported)** — full feed moderation (`admin.ts:88-109`). Common for UGC apps, but broader than “reports only.”
4. **Deletion “Mark completed” does not delete the account** — staff must delete elsewhere (`App.tsx:701-703`); inbox email alone is enough to identify a member.
5. **No MFA / AAL2** — login is password-only (`App.tsx:44-50`); no MFA references in `apps/admin` or `admin.ts`.
6. **No dedicated audit log** — only incidental fields (`reviewed_by`, `processed_by`, `removed_by`); no admin activity log table or MFA-gated access.

---

## Cloudinary

- **Private progress photos:** No admin route lists or signs them. Member signing is in `apps/api/src/routes/photos.ts` via `signedDeliveryUrl`; admin never calls that for progress photos.
- **Post media:** Admin can **destroy** post images on takedown (`destroyPostMedia` in `admin.ts:71,134`; `apps/api/src/lib/cloudinary.ts:68-83`). Admin UI does **not** open/render those images. API still returns URL fields for posts.
- **Conclusion:** Admins are **not** given a signed-URL path to open members’ private progress photos. They can delete community-post media on moderation.

---

## MFA / audit

| Control | Present? | Evidence |
|---|---|---|
| MFA / AAL2 | **No** | Password login only `App.tsx:49`; grep MFA/AAL in admin/api admin routes = none |
| Audit log of admin access/actions | **No** dedicated log | Only `reviewed_by` / `processed_by` / `removed_by` on specific rows |

---

## `is_admin()` RLS summary

| Table | Admin RLS | Ops |
|---|---|---|
| `account_deletion_requests` | `is_admin()` | **SELECT only** (`store_readiness_hardening.sql:88-90`) |
| All health/tracking tables listed above | No admin policy | Own-user only → **admins cannot SELECT others’ rows via RLS** |
| `profiles` | Own only | Admin cannot SELECT other profiles via RLS; list comes from **service-role API** |
| `post_reports` | Own reports only via RLS | Open reports list is **service-role API** |

**Service-role note (accuracy, not UI):** the API process *could* query any table with `getAdminClient()`, but **current** `/admin/*` routes do not select health/tracking tables—only the fields documented above.

---

## `/admin/*` API routes (fields + actions)

| Route | Method | Select / fields | Actions |
|---|---|---|---|
| `/admin/reports` | GET | `post_reports`: `id, reason, status, created_at, reporter_id, post_id` + nested `community_posts(id, body, author_id, community_id, removed_at, communities(slug, name))` | List open reports |
| `/admin/reports/:id/action` | POST | Reads `id, post_id`; on remove also `photo_urls, before_url, after_url` | Keep or remove post; destroy media |
| `/admin/posts` | GET | `id, body, author_id, community_id, created_at, removed_at, moderation_status, photo_urls, before_url, after_url, communities(slug, name)` | List / filter posts |
| `/admin/posts/:id/moderate` | POST | Reads media URLs; returns `id, moderation_status, removed_at` | Approve (restore) or reject (takedown + destroy media) |
| `/admin/deletion-requests` | GET | `select('*')` on open rows | List web deletion inbox |
| `/admin/deletion-requests/:id/complete` | POST | Updates `status, processed_at, processed_by` | Mark completed (no account delete) |
| `/admin/members` | GET | `id, full_name, email, gender, community_id, role, suspended_at, deleted_at, created_at, communities(slug, name)` | List members |
| `/admin/members/:id/suspend` | POST | Updates `suspended_at` | Suspend / unsuspend |
| `/admin/members/:id/move` | POST | Updates `community_id` | Move women/men |
| `/admin/community-changes` | GET | `select('*')` + join `profiles(id, full_name, email)` + communities | List pending moves |
| `/admin/community-changes/:id` | POST | Updates request + optionally `profiles.community_id` | Approve / reject |
| `/admin/announcements` | GET | `select('*')` | List announcements |
| `/admin/announcements` | POST | Insert announcement fields | Create / optional publish |
| `/admin/announcements/:id/publish` | POST | `select('*')` after publish | Publish + push |

---

*Inventory generated from a read-only review of `apps/admin`, `apps/api/src/routes/admin.ts`, `apps/api/src/middleware/auth.ts`, `apps/api/src/lib/cloudinary.ts`, and `supabase/migrations` RLS policies.*
