# My Era Rx — Legal Pages & Account Deletion Audit Report

> **Mode:** READ-ONLY validation against `docs/LEGAL_PAGES_AUDIT.md` (no code changes made during the audit).  
> **Date:** December 4, 2026  
> **Verdict:** **NOT READY**

**Live URLs checked:**
- Privacy: `https://myerax-legal-rkf5.vercel.app/privacy/`
- Terms: `https://myerax-legal-rkf5.vercel.app/terms/`
- Delete account: `https://api-my-era-rx.vercel.app/legal/delete-account`
- Delete data: `https://api-my-era-rx.vercel.app/legal/delete-data`

---

## A. Summary

| Status | Count (approx.) |
|---|---|
| ✅ PASS | 28 |
| ⚠️ WARN | 22 |
| ❌ CRITICAL | 38 |
| ❓ UNVERIFIED | 1 |
| 🧑 MANUAL | 6 |
| ➖ N/A | 1 |

**Verdict:** `NOT READY` (many CRITICALs; READY requires 0 CRITICAL and 0 UNVERIFIED).

### Top 10 issues

1. **[1.6/1.7]** In-app legal is a diverging local copy; links are `/legal/*`, not hosted HTTPS.
2. **[1.8]** Repo `docs/legal/*.html` still has `[COMPANY_LEGAL_NAME]` / blank fill-boxes (live site is filled).
3. **[2.1]** App name is **My Era-RX** everywhere; agreed value is **My Era Rx**.
4. **[2.5/5.9]** Deletion timeframe is vague (“reasonable period” / “as soon as possible”), not a fixed day count.
5. **[3.2]** Gender collected for community placement; Privacy does not disclose it.
6. **[3.5]** Policy claims device/OS/app version/logs/IP + “product improvement”; app does not store those diagnostics.
7. **[4.2]** No age gate at sign-up despite “at least 13”.
8. **[4.6/4.7]** Terms lack explicit zero-tolerance + full prohibited-content list (medication buy/sell, etc.).
9. **[5.5/5.6]** Web deletion: no email verification; no rate limiting.
10. **[6.3/6.4/6.5]** Delete-data paths wrong/missing: no photo-delete UI; dose/weight/measurement logs not deletable in UI/API.

---

## B. ❌ CRITICAL findings

### [1.6] Single source of truth broken

- **Evidence:** `apps/mobile/src/lib/legalDocs.ts:15-23` (`APP='My Era-RX'`, Effective November 26, 2026); live `https://myerax-legal-rkf5.vercel.app/privacy/` (Effective December 4, 2026, filled entity); `docs/legal/privacy-policy.html:45-46` still `[EFFECTIVE_DATE]` / `[COMPANY_LEGAL_NAME]`
- **Why it fails:** In-app copy ≠ hosted pages ≠ repo HTML. App does not deep-link to hosted HTTPS.
- **What needs to change:** One canonical HTML; app opens those URLs (or embeds identical text).

### [1.7] In-app links are local-only

- **Evidence:** `apps/mobile/app/(auth)/sign-up.tsx:87-92`; `apps/mobile/app/(tabs)/me.tsx:237-241`; `apps/mobile/app/help-about.tsx:60-61` — all `router.push('/legal/privacy'|'/legal/terms')`
- **Why it fails:** Pass criteria require hosted HTTPS Privacy/Terms URLs.
- **What needs to change:** Open `https://…/privacy` and `/terms` (or final myerarx.com URLs).

### [1.8] Placeholders in legal sources

- **Evidence:** `docs/legal/privacy-policy.html:46,51-55,188,244-247` (`[COMPANY_LEGAL_NAME]`, `[SUPPORT_EMAIL]`, blanks); `docs/legal/terms-and-conditions.html:45,50-55,99,211,218-221`; `docs/legal/STORE-UPLOAD-INSTRUCTIONS.md:27-28` YOURDOMAIN, `:41` `[COMPANY_LEGAL_NAME]`
- **Why it fails:** Store-facing drafts still contain placeholders.
- **What needs to change:** Replace all placeholders; keep repo in sync with live site.

### [2.1] App name not "My Era Rx"

- **Evidence:** `legalDocs.ts:16` `'My Era-RX'`; `app.json:3` `"My Era-RX"`; `app.ts:74` `"My Era-RX"`; live Privacy title `"My Era-RX"`; `sign-in.tsx:46` `"My Era-RX account"`
- **Why it fails:** Agreed name is "My Era Rx" (not "My Era-RX").
- **What needs to change:** Rename consistently on all legal pages + store listing + in-app.

### [2.2] Operator missing on deletion pages / placeholders in repo HTML

- **Evidence:** Live Privacy/Terms: "My Era RX LLC"; `apps/api/src/app.ts:74-143` delete pages have no LLC; `docs/legal/*.html` still `[COMPANY_LEGAL_NAME]`
- **Why it fails:** Delete-account/delete-data must show "My Era RX LLC".
- **What needs to change:** Add operator name to both deletion pages; fix repo HTML.

### [2.5] Deletion timeframe vague

- **Evidence:** `legalDocs.ts:117` "within a reasonable period"; privacy live §6 "within a reasonable period"; `app.ts:78,156` "as soon as possible"; `account.ts:106-107` same
- **Why it fails:** Vague wording = CRITICAL; need one identical day count.
- **What needs to change:** e.g. "within 30 days" everywhere (Privacy, Terms, both deletion pages).

### [3.1 / 3.2] Gender (and other fields) not described in Privacy

- **Evidence:** `profiles.gender` in `supabase/migrations/20261016000000_day1_foundation.sql:28`; `onboarding/profile.tsx:226-270` community_slug from gender; live Privacy §1.1–1.2 lists name/email/health but **not** gender
- **Why it fails:** Apple 5.1.1(i) — collected data must be disclosed; gender used for community placement.
- **What needs to change:** Disclose gender + purpose; finish full inventory vs policy (see F.3).

### [3.5] Diagnostics / IP / product-improvement claims unsupported

- **Evidence:** `legalDocs.ts:67-73,92`; live Privacy §1.4 + §2 "Improve product reliability"; Stored: `push_tokens.token/platform` only (`push.ts:16-24`; day1 migration `push_tokens`); API uses `console.warn`/`error` only — no IP/UA/log tables/analytics SDK in `apps/api/package.json`
- **Why it fails:** Policy overclaims; "product improvement" not backed by stored diagnostics.
- **What needs to change:** Reword to hosting-provider request logs only, or implement and declare storage.

### [3.6] Vendors not named

- **Evidence:** Code uses Supabase, Cloudinary (`cloudinary.ts`), Vercel (deploy), Expo Push (`pushSend.ts:58` exp.host), Open Food Facts + USDA (`food.ts:109-146`), Apple/Google Sign-In; live Privacy names only "Supabase" + vague "cloud image hosting" / "push notification services"
- **Why it fails:** Each provider must be named with purpose.
- **What needs to change:** Name Cloudinary, Vercel, Expo, OFF, USDA FDC, Apple, Google.

### [3.14] Retention periods missing

- **Evidence:** Privacy/`legalDocs` only "reasonable period" / "limited records"; no backup/log/deletion-record days
- **Why it fails:** Google account deletion expects specific periods.
- **What needs to change:** State deletion days, backup overwrite days, log retention, deletion-record retention.

### [3.15] Cleartext enabled vs security/HTTPS expectations

- **Evidence:** `apps/mobile/app.json:28` `"usesCleartextTraffic": true`; Cloudinary authenticated+signed exists (`cloudinary.ts:18-26`) — OK for photos; Policy security is generic (live §9)
- **Why it fails:** Cleartext traffic undermines “encryption in transit” / HTTPS-only story for stores.
- **What needs to change:** Set `usesCleartextTraffic` false; align security wording with real controls.

### [4.2] No age gate

- **Evidence:** `sign-up.tsx:20-49` email/password only — no DOB or age confirmation; Terms/Privacy state under/at least 13
- **Why it fails:** Stated minimum age is not enforced.
- **What needs to change:** DOB or explicit age confirmation matching chosen minimum.

### [4.6] No explicit zero-tolerance clause

- **Evidence:** live Terms §5 / `legalDocs.ts:210-227` — rules + reporting, but no "no tolerance for objectionable content or abusive users"
- **Why it fails:** Apple 1.2 expects explicit zero-tolerance language in EULA/Terms.
- **What needs to change:** Add explicit zero-tolerance sentence.

### [4.7] Prohibited list incomplete in Terms

- **Evidence:** Terms ban harassment/sexual/medical-advice-as-care/spam; missing explicit: underwear; buying/selling/sourcing medication; body-shaming; sharing others' info. App guidelines have fuller list: `new-post.tsx:26-27`
- **Why it fails:** Terms (store EULA) must carry the full bans, not only in-app dialog.
- **What needs to change:** Mirror guidelines list into Terms.

### [4.9] Report comment promised loosely / not implemented

- **Evidence:** Terms: "reporting tools" / "report content"; API only `POST /community/posts/:id/report` (`community.ts:490`); no `comments/*/report`; mobile grep `reportComment` = none
- **Why it fails:** If Terms imply reporting any content including comments, comment report must exist.
- **What needs to change:** Implement report-comment UI+API, or narrow Terms to posts only (still risky).

### [4.10] Report member not implemented

- **Evidence:** Only hide-member / block (`community.ts:522+`; community.tsx hide flow); no report-member endpoint
- **Why it fails:** Google UGC expects member reporting where promised; Terms don't clearly offer it either — gap vs platform norms.
- **What needs to change:** Add report-member or clarify Terms + rely on post report + block only if counsel agrees.

### [4.16] Account deletion clause incomplete

- **Evidence:** `legalDocs.ts:194` email + Me→Delete account; live Terms §3 support email only; no web URL; no fixed timeframe
- **Why it fails:** Must state in-app path + web URL + identical day count.
- **What needs to change:** Add `https://api-my-era-rx.vercel.app/legal/delete-account` (or final URL) + N days.

### [5.2] Delete-account branding

- **Evidence:** `app.ts:60,74` "My Era-RX"; no "My Era RX LLC" on page
- **Why it fails:** Must match store listing names exactly (My Era Rx + My Era RX LLC).
- **What needs to change:** Fix names on page.

### [5.5] No verification step for web deletion

- **Evidence:** `account.ts:91-108` inserts email into `account_deletion_requests` immediately; page does not mention confirmation link/token
- **Why it fails:** Anyone can submit any email; no confirm-before-delete.
- **What needs to change:** Email confirmation link + token expiry before processing.

### [5.6] No rate limiting

- **Evidence:** No rateLimit middleware in `apps/api`; deletion-request is public POST
- **Why it fails:** Abuse/spam of inbox; security requirement.
- **What needs to change:** Rate limit per IP + per email; keep non-enumerating responses.

### [5.7] What-is-deleted list incomplete vs purge code

- **Evidence:** Page `app.ts:90` vague "profile, tracking data, community posts/comments, photos"; Code: `account.ts:69-78` revoke Apple, Cloudinary media, detach FKs, `auth.admin.deleteUser` + cascades (profiles, doses, weights, measurements, food, photos, push_tokens, prefs, posts, etc.)
- **Why it fails:** Page must list each data type matching purge.
- **What needs to change:** Explicit checklist matching Section 5.7 pass criteria.

### [5.8] What is retained vague

- **Evidence:** `app.ts:90` "Some limited records may be retained where required for security or law."
- **Why it fails:** Must name each retained item + period.
- **What needs to change:** List deletion request row, backups, server logs + days.

### [5.9] Timeframe not a number of days

- **Evidence:** `app.ts:78` "as soon as possible"
- **Why it fails:** Must match Section 2.5 fixed day count.
- **What needs to change:** State specific N days.

### [6.2] Delete-data branding

- **Evidence:** `app.ts:131,142-143` "My Era-RX"; no LLC
- **Why it fails:** Same as 5.2.
- **What needs to change:** Fix names.

### [6.3] In-app paths do not match app

- **Evidence:**
  - Photos: page says "Progress → Photos → delete individual photos"; API `deletePhoto` exists (`api.ts:183`) but **no UI calls it** (only definition).
  - Schedules: page "open schedules → delete"; app label is Me → "Shot Days" → `injection-schedules.tsx:162` "Delete schedule" (not "schedules").
  - Food: `food.tsx:232` "Delete" — OK path Food tab.
  - Profile: Me → Edit profile — OK.
- **Why it fails:** Photo delete path doesn't exist in UI; schedule labels wrong.
- **What needs to change:** Add photo delete UI or remove claim; fix labels to Shot Days / Delete schedule.

### [6.4] Dose logs not deletable

- **Evidence:** `doses.ts` has POST regimens/logs/stop — no DELETE for logs/regimens; delete-data page does not list dose logs or email route for them
- **Why it fails:** Must be deletable in-app or offered via email route on the page.
- **What needs to change:** Add delete UI/API or document email path for dose data.

### [6.5] Weight & measurement logs not deletable

- **Evidence:** `weights.ts` / `measurements.ts` — POST only, no DELETE; page mentions weight only in email example, not in-app path
- **Why it fails:** Same rule as 6.4.
- **What needs to change:** Add delete or clear email path for weight/measurements.

### [6.7] Retention/timeframe mismatch with §5

- **Evidence:** `app.ts:156` "as soon as possible" / "limited records"
- **Why it fails:** Must match fixed values from §5.
- **What needs to change:** Same N-day language as delete-account + Privacy.

### [7.2] Apple token revoke unreliable

- **Evidence:** `appleRevoke.ts:38-51` — looks for refresh_token on identity; often missing → warn + return; no retry queue; called from `account.ts:74`
- **Why it fails:** Must revoke with a stored token and handle failures robustly.
- **What needs to change:** Persist Apple refresh/authorization token at Sign in with Apple; retry/log failures.

### [8.1 / 8.2] Store privacy forms would conflict with policy

- **Evidence:** Gender collected but undeclared; Diagnostics claimed but not stored; Device ID (push token) stored
- **Why it fails:** App Privacy / Data safety must match policy AND code.
- **What needs to change:** Align policy + forms after fixing 3.x inventory.

### [8.3] Encryption in transit claim not fully true

- **Evidence:** `app.json:28` `usesCleartextTraffic: true`
- **Why it fails:** Cleartext allowed on Android.
- **What needs to change:** Disable cleartext; cite HTTPS-only config.

---

## C. ⚠️ WARN findings

| ID | Issue | Evidence |
|---|---|---|
| 2.3 | Contact incomplete on deletion pages / in-app | Delete-account has no email/address; legalDocs contact email only, no street address |
| 2.7 | Effective dates diverge | Live Privacy/Terms Dec 4, 2026; legalDocs Nov 26, 2026; repo HTML `[EFFECTIVE_DATE]` |
| 2.8 | Cross-links incomplete | Privacy has no deletion URL; delete-account has no Privacy link; Terms “Related policy” vague |
| 3.4 | Deletion-form email not in Privacy | `account_deletion_requests.email` stored; policy silent |
| 3.11 | Community visibility wording | Feed exposes author_name/photo (`community.ts:221-222`), not email — mostly OK; policy could be clearer that tracking is private |
| 3.12 | Staff access | Admin sees profiles name/email/gender, posts, reports (`admin.ts:180-188,17-41`); not dose/weight UIs — wording MANUAL |
| 3.13 | Permissions | Listed; “optional” not consistently stated |
| 3.16 | GDPR framing | Live Privacy §3 “Legal bases (GDPR)” in US-only product |
| 4.4 | No 911 line | Not in Terms |
| 4.5 | Data accuracy / nutrition estimates | `help-about.tsx:73` estimates; not in Terms |
| 4.12 | Review time vague | Terms “timely manner”; admin report queue exists (`admin.ts:17`) |
| 4.15 | Licence ends on deletion | Not stated |
| 4.17 | Don’t rely solely on reminders | Not stated |
| 4.19 | Governing law | Live Terms §15 Florida; in-app Terms omit law/contact address |
| 5.10 | Manual processing | Admin deletion-requests UI (`admin` App.tsx:672+); SLA MANUAL |
| 5.11 | No completion email | complete endpoint only marks status (`admin.ts:167-177`) |
| 5.12 | No Privacy link / support on delete-account | `app.ts:73-90` |
| 5.13 | No `#delete-data` on delete-account | Separate `/legal/delete-data` |
| 6.6 | Email route | States account email + ASAP |
| 7.5 | Deletion record | email/note/status/dates (migration:70-78); no purge job |
| 8.4 | Data shared | Providers + community + OFF/USDA search terms — treat carefully in Data safety |
| 9.1 | Final URLs | Live typo domain + API paths, not myerarx.com/* |
| 9.2 | Typo domain `myerax-legal-…` | Used as live Privacy/Terms host |

**Also OK at WARN severity (pass criteria met):** 3.3 name/photo listed; 3.7 food search only sends query; 3.8 EXIF false; 4.14 health details default OFF.

---

## D. ❓ UNVERIFIED and 🧑 MANUAL

| ID | Status | What’s needed |
|---|---|---|
| 2.4 | 🧑 MANUAL | Minimum age value (13/16/18). All current text says **13** and matches; client must confirm. |
| 3.17 | 🧑 MANUAL | HIPAA / whether app data is part of clinic medical record — **absent** from Privacy/Terms. |
| 4.1 | ✅ / 🧑 | Age + guardian clause present; value itself MANUAL. |
| 4.18 | 🧑 MANUAL | If Apple **standard** EULA → N/A. If custom Terms pasted as EULA → need Apple minimum EULA section (missing) → would be CRITICAL. Decision required. |
| 5.10 SLA | 🧑 MANUAL | Manual admin processing — confirm SLA days. |
| 7.4 | 🧑 MANUAL | Backup/log retention days (Supabase/Vercel plans) not in repo. |
| 3.12 wording | 🧑 MANUAL | Lawyer wording for what clinic staff can see. |
| Live vs repo HTML deploy source | ❓ UNVERIFIED | Live Privacy/Terms are filled; repo `docs/legal/*.html` still placeholders — deploy source of `myerax-legal-rkf5` not found as a separate app folder in this repo. |

---

## E. Full results table (every ID)

| ID | Check | Status | Evidence | Note |
|---|---|---|---|---|
| 1.1 | Privacy source | ✅ | `docs/legal/privacy-policy.html`; live `myerax-legal-rkf5…/privacy/` | Repo ≠ live fill state |
| 1.2 | Terms source | ✅ | `docs/legal/terms-and-conditions.html`; live `/terms/` | Same |
| 1.3 | Delete-account | ✅ | `apps/api/src/app.ts:53-120` GET; `account.ts:91` POST `/account/deletion-request` | |
| 1.4 | Delete-data | ✅ | `apps/api/src/app.ts:124-161` | |
| 1.5 | In-app copy | ✅ | `legalDocs.ts`; shown `app/legal/[slug].tsx:7-13` | |
| 1.6 | Single SoT | ❌ | legalDocs vs live vs docs HTML diverge | CRITICAL |
| 1.7 | In-app HTTPS links | ❌ | me.tsx:237; sign-up.tsx:87; help-about.tsx:60 local routes | CRITICAL |
| 1.8 | Placeholders | ❌ | privacy-policy.html:46+; terms:45+; STORE-UPLOAD:27 | CRITICAL |
| 2.1 | App name | ❌ | My Era-RX everywhere | Need My Era Rx |
| 2.2 | Operator | ❌ | LLC on live P/T; missing on delete pages; placeholders in repo | |
| 2.3 | Contact | ⚠️ | Support@myerarx.com in legalDocs/live; address on live P/T only | |
| 2.4 | Min age | 🧑 | All say 13 (Privacy/Terms/legalDocs) | Value pending client |
| 2.5 | Deletion days | ❌ | “reasonable period” / “as soon as possible” | |
| 2.6 | In-app path | ✅ | Pages: Me→Delete account; me.tsx:257 label “Delete account” | |
| 2.7 | Effective dates | ⚠️ | Live Dec 4; in-app Nov 26; repo placeholder | |
| 2.8 | Cross-links | ⚠️ | Incomplete | |
| 3.1 | Data inventory | ❌ | See F.3 — gender etc. missing from policy | |
| 3.2 | Gender | ❌ | Collected; not in Privacy | |
| 3.3 | Name/photo | ✅ | Privacy §1.1 | |
| 3.4 | Deletion email | ⚠️ | Stored; undeclared | |
| 3.5 | Diagnostics claim | ❌ | Claimed vs not stored | |
| 3.6 | Vendors named | ❌ | Many unnamed | |
| 3.7 | Food search | ✅ | food.ts:109-204; query only | |
| 3.8 | Location/EXIF | ✅ | photos.ts:47,85 exif:false | |
| 3.9 | No ads/analytics | ✅ | No ad/analytics SDKs in mobile/api package.json; policy no ads | |
| 3.10 | Health not sold | ✅ | Privacy “do not use… advertising… sale” | |
| 3.11 | Community visibility | ✅ | author_name/photo only in feed | Could be clearer |
| 3.12 | Staff access | ⚠️ | Admin members/posts/reports | MANUAL wording |
| 3.13 | Permissions | ⚠️ | Listed; optional weak | |
| 3.14 | Retention detail | ❌ | No day counts | |
| 3.15 | Security claims | ❌ | cleartext true | Signed Cloudinary OK |
| 3.16 | GDPR framing | ⚠️ | Privacy §3 | |
| 3.17 | HIPAA | 🧑 | Absent | |
| 4.1 | Age+guardian | ✅/🧑 | Present; value MANUAL | |
| 4.2 | Age gate | ❌ | sign-up.tsx no DOB | |
| 4.3 | Medical disclaimer | ✅ | Live Terms §2 diagnose/cure/treat/prevent | |
| 4.4 | 911 | ⚠️ | Missing | |
| 4.5 | Data accuracy | ⚠️ | Not in Terms | |
| 4.6 | Zero tolerance | ❌ | Missing phrase | |
| 4.7 | Prohibited list | ❌ | Incomplete vs guidelines | |
| 4.8 | Report post | ✅ | Terms + community.tsx + community.ts:490 | |
| 4.9 | Report comment | ❌ | No API/UI | |
| 4.10 | Report member | ❌ | Hide only | |
| 4.11 | Block member | ✅ | hidden_members + feed filter | |
| 4.12 | Response time | ⚠️ | “timely”; queue exists | |
| 4.13 | Guidelines accept | ✅ | new-post + accept-guidelines API | |
| 4.14 | Health optional | ✅ | defaults false | |
| 4.15 | Content licence | ⚠️ | No end-on-deletion | |
| 4.16 | Deletion clause | ❌ | No URL/days | |
| 4.17 | Notifications | ⚠️ | Partial | |
| 4.18 | Apple EULA extras | 🧑 | Decision: standard vs custom | |
| 4.19 | Governing law | ⚠️ | Live FL; in-app missing | |
| 5.1 | Loads 200 | ✅ | curl 200 HTML | |
| 5.2 | App+developer names | ❌ | My Era-RX; no LLC | |
| 5.3 | Steps prominent | ✅ | app.ts:76-78 | |
| 5.4 | Email required | ✅ | `required` + zod email (`account.ts:10-12`) | Note field optional only |
| 5.5 | Verification | ❌ | None | |
| 5.6 | Rate limit | ❌ | None | |
| 5.7 | Deleted list | ❌ | Vague vs code | |
| 5.8 | Retained list | ❌ | Vague | |
| 5.9 | Timeframe | ❌ | ASAP | |
| 5.10 | Who processes | ⚠️/🧑 | Manual admin UI | SLA MANUAL |
| 5.11 | Completion email | ⚠️ | None | |
| 5.12 | Contact+privacy | ⚠️ | Missing on page | |
| 5.13 | #delete-data | ⚠️ | Separate route | |
| 5.14 | Mobile viewport | ✅ | meta in `<head>` app.ts:59 | |
| 6.1 | Stray text | ✅ | viewport in head | |
| 6.2 | Names | ❌ | My Era-RX; no LLC | |
| 6.3 | Paths match app | ❌ | Photo delete UI missing; Shot Days mislabeled | |
| 6.4 | Dose deletable | ❌ | No DELETE | |
| 6.5 | Weight/meas deletable | ❌ | No DELETE | |
| 6.6 | Email route | ⚠️ | Present + ASAP | |
| 6.7 | Retention match | ❌ | Vague | |
| 7.1 | Hard delete | ✅ | account.ts:69-78 + cascades | |
| 7.2 | Apple revoke | ❌ | Often no token | |
| 7.3 | Timing claim | ✅ | In-app sync delete; web ASAP (still vague elsewhere) | |
| 7.4 | Backup claims | 🧑 | Not in code | |
| 7.5 | Deletion record | ⚠️ | email+note+dates; no purge | |
| 8.1 | Apple mapping | ❌ | Conflicts | See F.7 |
| 8.2 | Google mapping | ❌ | Conflicts | See F.7 |
| 8.3 | Encryption transit | ❌ | cleartext true | |
| 8.4 | Data shared | ⚠️ | Providers + community + OFF/USDA search terms | “No data shared” only if search treated carefully |
| 9.1 | Final URLs | ⚠️ | myerax-legal + api-my-era-rx | |
| 9.2 | Typo domain | ⚠️ | `myerax-legal-rkf5` | |
| 9.3 | HTML not PDF | ✅ | content-type text/html | PDFs exist as extras in docs/legal |
| 9.4 | Public | ✅ | 200 no auth | |

---

## F. Inventories

### 1. Legal page sources (Section 1)

| Surface | Source |
|---|---|
| Hosted Privacy (live) | `https://myerax-legal-rkf5.vercel.app/privacy/` (filled). Repo draft: `docs/legal/privacy-policy.html` (placeholders). |
| Hosted Terms (live) | `https://myerax-legal-rkf5.vercel.app/terms/`. Repo: `docs/legal/terms-and-conditions.html`. |
| Delete account | `apps/api/src/app.ts` GET `/legal/delete-account`; POST `apps/api/src/routes/account.ts` `/account/deletion-request` |
| Delete data | `apps/api/src/app.ts` GET `/legal/delete-data` |
| In-app | `apps/mobile/src/lib/legalDocs.ts` via `apps/mobile/app/legal/[slug].tsx` |
| Versions | `apps/mobile/src/lib/legalVersions.ts` (`2026-11-26`) |

### 2. App-name / operator / age / timeframe statements

| Statement | Locations |
|---|---|
| **My Era-RX** (wrong vs agreed) | app.json:3; legalDocs.ts:16; app.ts titles; live P/T; reminders copy; sign-in |
| **My Era Rx** (agreed) | packages/shared tokens comment; audit doc only |
| **My Era RX LLC** | legalDocs.ts:15; legalVersions.ts:6; live Privacy/Terms contact — **not** on delete pages |
| Address | Live P/T only: `7901 4th St N, Suite 300, St. Petersburg, FL 33702` |
| Support@myerarx.com | legalDocs, legalVersions, live P/T, delete-data mailto |
| Age **13** | Privacy children’s; Terms §1; legalDocs privacy§7 + terms§1 — consistent |
| Timeframe | Only vague phrases — no numeric days anywhere |

### 3. Data inventory vs policy (3.1)

| Field / data | Table | In Privacy? |
|---|---|---|
| email, full_name, photo | profiles | Y |
| **gender**, other_gender_text | profiles | **N** |
| units, height, start/current/goal weight | profiles | Y (partial) |
| calorie_goal_kcal | profiles | Y (calorie) |
| dose regimens / logs | dose_regimens, dose_logs | Y |
| injection_schedules | injection_schedules | Y |
| weight_logs | weight_logs | Y |
| measurement_logs | measurement_logs | Y |
| food_logs | food_logs | Y |
| progress_photos | progress_photos | Y |
| community posts/comments/likes | community_* | Y |
| post_reports | post_reports | Y (reports) |
| hidden_members | hidden_members | N (block list) |
| push_tokens | push_tokens | Y |
| notification_prefs | notification_prefs | Y |
| announcement_reads | announcement_reads | N |
| account_deletion_requests | account_deletion_requests | N |
| legal acceptance versions | profiles (migration legal_acceptance) | N |
| Device OS/app version/IP/diagnostics DB | — | Claimed Y / stored **N** |

### 4. Vendors detected vs named (3.6)

| Vendor | In code | Named in Privacy? |
|---|---|---|
| Supabase | yes | Y (named) |
| Cloudinary | yes | Vague “cloud image hosting” |
| Vercel | host | N |
| Expo Push (`exp.host`) | yes | Vague “push” |
| Apple Sign In | yes | As auth method, not as processor |
| Google Sign In | yes | As auth method |
| Open Food Facts | yes | N |
| USDA FDC | yes | N |
| Resend/SendGrid/SES | not found | N/A |

### 5. Terms promises vs features (4.8–4.13)

| Feature | In Terms? | Implemented? |
|---|---|---|
| Report post | Y (reporting tools) | Y UI+API |
| Report comment | Implied only | **N** |
| Report member | N / unclear | **N** (hide/block only) |
| Block member | Not explicit “block” | Y server-side hide |
| Review SLA | “timely” | Admin `/admin/reports` queue |
| Guidelines before post | Not in Terms; in app | Y recorded version |

### 6. Deletion: code vs pages (5.7, 7.1)

**Code deletes (in-app):** Apple revoke attempt → Cloudinary profile/progress/post media → detach admin FKs → `auth.admin.deleteUser` → DB cascades for user-owned rows.

**Pages say:** Vague “profile, tracking data, community posts/comments, photos”; web “as soon as possible”; “limited records”.

**Gaps:** Pages omit gender/units/doses/schedules/weights/measurements/food/calorie goal/push tokens/prefs; no retention periods; web not verified/rate-limited.

### 7. Apple App Privacy + Google Data safety (8.1 / 8.2)

| Type | Collected? | Linked to user? | Purpose (from product) | Policy match? |
|---|---|---|---|---|
| Name | Y | Y | Account/community | Y |
| Email | Y | Y | Account | Y |
| User ID | Y | Y | Auth | Implied |
| Health | Y | Y | Tracking | Y |
| Photos | Y | Y | Progress/profile/posts | Y |
| Other UGC | Y | Y | Community | Y |
| Other (gender) | Y | Y | Community placement | **N** |
| Device ID (push token) | Y | Y | Notifications | Partial |
| Diagnostics | Policy Y / code **N** | — | — | **Conflict** |
| Ads/tracking SDK | N | — | — | Y |

---

## Agreed values (from audit checklist)

| Item | Required value |
|---|---|
| App name | **My Era Rx** (not "My Era-RX") |
| Operator / legal entity | **My Era RX LLC** |
| Address | 7901 4th St N, Suite 300, St. Petersburg, FL 33702 |
| Support email | Support@myerarx.com |
| Minimum age | PENDING client answer (13, 16 or 18) |
| Deletion timeframe | One number of days, identical everywhere (suggested 30) |
| Distribution | United States only |

---

*Report generated from a read-only run of `docs/LEGAL_PAGES_AUDIT.md` against the MyEra repository and live legal URLs.*
