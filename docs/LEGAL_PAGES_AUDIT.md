# My Era Rx — Legal Pages & Account Deletion Audit

> **Audience:** an AI coding agent (Cursor) running against this repository.
> **Purpose:** VALIDATE the Privacy Policy, Terms of Use, Account Deletion page and Data Deletion page — and the code behind them — against Apple App Store and Google Play requirements, and check they match what the app actually does.
> **Live URLs today (for reference):**
> - Privacy: `https://myerax-legal-rkf5.vercel.app/privacy/`
> - Terms: `https://myerax-legal-rkf5.vercel.app/terms/`
> - Delete account: `https://api-my-era-rx.vercel.app/legal/delete-account`
> - Delete data: `https://api-my-era-rx.vercel.app/legal/delete-data`

---

## ⛔ RULES FOR THE AUDITOR — READ FIRST

1. **READ-ONLY. DO NOT MODIFY ANY FILE.** No edits, no new files, no installs, no migrations, no commits.
2. Find the source of every legal page in the repo (HTML/MD/TS/route handlers), plus the in-app copy (e.g. `legalDocs.ts`). Search `docs/legal`, `apps/api` (routes serving `/legal/*`), `apps/mobile`, `apps/admin`, any separate legal site folder, and `packages/shared`.
3. **Evidence is mandatory:** every result cites `path/file:line` (or quotes the page text). No evidence → **UNVERIFIED**, never PASS.
4. Anything that needs a human/business answer → **MANUAL**. Not applicable → **N/A** with reason.
5. Check every item in order. Do not skip sections.
6. Produce the report in **Section 11** format.

### Status values

| Status | Meaning |
|---|---|
| ✅ PASS | Correct, with evidence |
| ⚠️ WARN | Works but should be clearer / improved |
| ❌ CRITICAL | Likely store rejection, policy violation, or the page says something the app doesn't do (or vice versa) |
| ❓ UNVERIFIED | Should be checkable but evidence not found |
| 🧑 MANUAL | Needs a business/legal answer |
| ➖ N/A | Doesn't apply (give reason) |

### Agreed values (every page and the app must use exactly these)

| Item | Required value |
|---|---|
| App name | **My Era Rx** (not "My Era-RX") |
| Operator / legal entity | **My Era RX LLC** |
| Address | 7901 4th St N, Suite 300, St. Petersburg, FL 33702 |
| Support email | Support@myerarx.com |
| Minimum age | **PENDING client answer (13, 16 or 18)** → mark MANUAL, but report every place an age is stated and whether they all match |
| Deletion timeframe | One number of days, identical everywhere (suggested 30) |
| Distribution | United States only |

---

## 1. Locate Every Source

| ID | Check | Pass criteria | Severity |
|---|---|---|---|
| 1.1 | Privacy Policy source | Report file(s) that generate the hosted Privacy page | (info) |
| 1.2 | Terms source | Report file(s) that generate the hosted Terms page | (info) |
| 1.3 | Delete-account page source | Report route handler/template for `/legal/delete-account` and the POST handler for the form | (info) |
| 1.4 | Delete-data page source | Report route/template for `/legal/delete-data` | (info) |
| 1.5 | In-app legal copy | Report in-app Privacy/Terms text (e.g. `legalDocs.ts`) and where it is shown | (info) |
| 1.6 | Single source of truth | In-app copy and hosted pages have the SAME text, or the app links to the hosted HTTPS pages. Two diverging versions → CRITICAL | CRITICAL |
| 1.7 | In-app links | Sign-up, Me/Settings and community-guidelines screens link to the hosted HTTPS Privacy and Terms URLs (not local-only routes). List every link with file:line | CRITICAL |
| 1.8 | Placeholders | Search all legal sources for `[COMPANY`, `YOURDOMAIN`, `[CONFIRM`, `TODO`, `lorem`, `example.com`, `TBD`. List each | CRITICAL |

---

## 2. Cross-Page Consistency

| ID | Check | Pass criteria | Severity |
|---|---|---|---|
| 2.1 | App name | Every page + in-app copy says "My Era Rx". List each variant found ("My Era-RX", "MyEraRx", etc.) | CRITICAL |
| 2.2 | Operator name | "My Era RX LLC" on Privacy, Terms, Delete-account and Delete-data pages | CRITICAL |
| 2.3 | Contact details | Same email + address on all pages | WARN |
| 2.4 | Minimum age | List every age statement (Privacy, Terms, in-app copy, sign-up code, age gate). All must state the same age → mismatch = CRITICAL; the value itself = MANUAL | CRITICAL |
| 2.5 | Deletion timeframe | Same number of days on Privacy, Terms, Delete-account, Delete-data. Vague wording ("reasonable period", "as soon as possible") = CRITICAL | CRITICAL |
| 2.6 | In-app deletion path | Every page states the same path (e.g. "Me → Delete account") and it matches the actual screen/menu labels in `apps/mobile` (cite the screen file and label text) | CRITICAL |
| 2.7 | Effective dates | Present and identical on Privacy and Terms | WARN |
| 2.8 | Cross-links | Privacy links to deletion page; Terms links to Privacy; deletion pages link to Privacy | WARN |

---

## 3. Privacy Policy vs. What the Code Collects

Build a data inventory from the code (migrations in `supabase/migrations`, onboarding screens, API routes, push registration, upload code). Compare it to the policy.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 3.1 | **Data inventory table** | For every column/field holding user data (profiles, doses, regimens, injection_schedules, weight_logs, measurements, food_logs, calorie goal, progress_photos, community posts/comments/likes/reports/hidden members, push tokens, notification prefs, account_deletion_requests, announcement reads), list: field → table → is it described in the policy? (Y/N) | CRITICAL if any N | Apple 5.1.1(i), Google User Data |
| 3.2 | **Gender** | Policy lists gender and why it's used (community placement) | CRITICAL | Apple 5.1.1(i) |
| 3.3 | Display name / profile photo | Listed | WARN | — |
| 3.4 | Deletion-request email (web form) | Policy says the email submitted on the deletion form is stored | WARN | — |
| 3.5 | **Diagnostics / IP / device data claim** | Policy currently says it collects device type, OS, app version, logs, IP, network metadata and uses data to "improve product reliability". Check the code: is any of this STORED by the app/API (DB columns, log tables, analytics/crash SDK, logging middleware writing to storage)? Report exactly what is stored. If nothing is stored beyond hosting provider request logs → the policy must be reworded and "product improvement" removed (CRITICAL until fixed). If it IS stored → the App Store "Diagnostics" label and Google Data safety must declare it (MANUAL follow-up) | CRITICAL | Apple 2.3, 5.1.1; Google Data safety accuracy |
| 3.6 | **Vendors named** | Detect every external service in code/env (`package.json`, `.env.example`, API clients): Supabase, Vercel, Cloudinary, Expo Push, Apple Sign In, Google Sign In, Open Food Facts, USDA FDC, any email provider (Resend/SendGrid/SES/Supabase SMTP), any others. Each must be named in the policy with its purpose. List missing ones | CRITICAL | Apple 5.1.1(i) |
| 3.7 | Food search data | Policy says food databases receive only search terms. Verify in code that no user ID/email is sent to OFF/USDA, and that search terms are not stored by the API | WARN | Apple App Privacy (Search History) |
| 3.8 | Location | Policy states location is not collected / removed from photos. Verify image picker `exif: false` and/or server-side EXIF strip | WARN | Accuracy |
| 3.9 | No ads / analytics / tracking | Policy states none; verify no ad/analytics/tracking SDKs in any `package.json` | CRITICAL if policy and code disagree | Apple 5.1.2 |
| 3.10 | Health data use | Policy states health data is never sold or used for advertising/marketing/data mining | CRITICAL | Apple 5.1.3, Google Health |
| 3.11 | Community visibility | Policy states display name, profile photo and posts are visible to community members; tracking data and progress photos are private unless posted. Verify the community API only exposes those fields (no email, no full legal name, no tracking data) | CRITICAL | Privacy |
| 3.12 | Staff/admin access | Policy states what clinic staff can see. Verify in `apps/admin` + RLS what admins can actually read (profiles? dose/weight logs? photos?) and report it | WARN (MANUAL for wording) | Transparency |
| 3.13 | Permissions described | Camera, photos (system picker), notifications — each with purpose and "optional" | WARN | Apple 5.1.1 |
| 3.14 | Retention | Policy gives: deletion timeframe (days), backup overwrite period (days), server log retention (days), what deletion record is kept and for how long. Report each as present/missing | CRITICAL | Google account deletion (regulated industries) |
| 3.15 | Security statement | Claims (HTTPS, private photo storage with signed URLs, restricted access) are true in code (cleartext disabled, Cloudinary authenticated delivery, RLS) | CRITICAL if a claim is false | Accuracy |
| 3.16 | Jurisdiction framing | Report GDPR-style "legal bases" or EU wording in a US-only app → WARN (replace with US state-rights note for lawyer) | WARN | — |
| 3.17 | HIPAA position | Policy states whether app data is part of the clinic medical record → MANUAL if absent | MANUAL | Legal |

---

## 4. Terms of Use vs. What the App Does

Every promise in the Terms must exist in the code; every safety feature in the code should be described.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 4.1 | Minimum age + guardian clause | Age stated; if minimum < 18, a parent/guardian-permission line exists | CRITICAL (value MANUAL) | Apple age rating must match EULA |
| 4.2 | **Age gate in app** | Sign-up enforces the stated minimum age (DOB or confirmation). Report file:line or absence | CRITICAL | Apple 2.3.6 / consistency |
| 4.3 | Medical disclaimer | Contains "not a medical device and does not diagnose, treat, cure, or prevent any medical condition" + consult provider | CRITICAL | Google Health, Apple 1.4.1 |
| 4.4 | Emergency line | "Do not use for emergencies — call 911" | WARN | Health-app practice |
| 4.5 | Data accuracy | Nutrition values are estimates; user responsible for logged data | WARN | Apple 1.4.1 |
| 4.6 | **Zero tolerance** | Explicit "no tolerance for objectionable content or abusive users" | CRITICAL | Apple 1.2 |
| 4.7 | **Prohibited content list** | Explicitly bans: nudity / underwear / sexual photos; dosing or medical advice to others; buying, selling or sourcing medication; harassment/hate/body-shaming; sharing others' info; spam | CRITICAL | Apple 1.2, Google UGC & Prescription Drugs |
| 4.8 | **Report post** | Terms mention it AND code implements it (UI + API) | CRITICAL | Apple 1.2 |
| 4.9 | **Report comment** | Terms mention it AND code implements it. If Terms promise it but code lacks it → CRITICAL | CRITICAL | Apple 1.2 |
| 4.10 | **Report member** | Same rule as 4.9 | CRITICAL | Google UGC |
| 4.11 | **Block member** | Terms mention blocking AND code implements a real block (server-side feed filtering) | CRITICAL | Apple 1.2 |
| 4.12 | Response time | Terms state a review time (e.g. 24 hours). Report whether an admin report queue exists to support it | WARN | Apple 1.2 |
| 4.13 | Guidelines acceptance in app | Code requires accepting Terms/guidelines before first post, and records it | CRITICAL | Google UGC |
| 4.14 | Health details optional | Terms say weight change / before-after / dose label on posts are optional; verify they default OFF in code | WARN | Privacy |
| 4.15 | Content licence | Users keep ownership; limited licence to operate the App; ends on deletion | WARN | — |
| 4.16 | Account deletion clause | States in-app path + web URL + timeframe; matches Section 2 | CRITICAL | Apple 5.1.1(v) |
| 4.17 | Notifications clause | Reminders optional; don't rely solely on them | WARN | Apple 4.5.4 |
| 4.18 | EULA choice | If the Terms will be pasted as a **custom Apple EULA**, an "Apple App Store additional terms" section must exist (EULA is between user and developer not Apple; licence scope; Apple no support obligation; warranty/refund; product claims; IP claims; export/embargo compliance; developer name/address; third-party terms; Apple as third-party beneficiary). If Apple's standard EULA is used → N/A | CRITICAL if custom EULA without it | Apple minimum EULA terms |
| 4.19 | Governing law + contact | Present | WARN | — |

---

## 5. Delete-Account Page (Google Play required URL)

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 5.1 | Loads without errors | Route returns 200 HTML; no stray debug/meta text rendered in the body | CRITICAL | Google account deletion |
| 5.2 | **App + developer name** | Page shows "My Era Rx" and "My Era RX LLC" exactly as on the store listing | CRITICAL | Google account deletion |
| 5.3 | Steps prominent | In-app steps and web steps clearly visible at the top | CRITICAL | Google |
| 5.4 | **Email field required** | Form's account-email input is `required` in HTML AND validated server-side (reject empty/invalid email). Currently labelled "Optional" → CRITICAL | CRITICAL | Functionality |
| 5.5 | **Verification step** | POST handler emails a confirmation link to the account address; deletion only proceeds after confirmation (token, expiry). Page tells the user this. Absent → CRITICAL | CRITICAL | Security |
| 5.6 | Rate limiting / abuse | POST endpoint rate-limited (per IP + per email); no user-enumeration (same response whether or not the email exists) | CRITICAL | Security |
| 5.7 | **What is deleted (list)** | Page lists each data type, and it matches the actual purge code (account/auth user, profile, gender, units, profile photo, doses/regimens, injection schedules, weights, measurements, height/goals, food logs, calorie goal, progress photos, community posts/comments/likes/post photos, push tokens, notification prefs). Compare against the deletion/purge code and list mismatches | CRITICAL | Google |
| 5.8 | **What is retained + how long** | Page names each retained item with a period (deletion record, backups, server logs). Vague "limited records" → CRITICAL | CRITICAL | Google (regulated industries) |
| 5.9 | **Timeframe** | A specific number of days, matching Section 2.5 | CRITICAL | Google |
| 5.10 | Who processes web requests | Report how `account_deletion_requests` rows are processed (manual admin action? automated job?). If manual, report whether an admin screen exists to action them and mark the SLA MANUAL | WARN / MANUAL | Google |
| 5.11 | Completion email | User is emailed when deletion is completed | WARN | Apple account deletion guidance |
| 5.12 | Contact + privacy link | Support email and link to Privacy Policy visible | WARN | Google |
| 5.13 | Data deletion anchor | If one page also serves partial data deletion, the section has an HTML id (e.g. `#delete-data`) usable as the optional Data deletion URL | WARN | Google |
| 5.14 | Mobile-friendly | Page renders correctly on a phone (viewport meta tag in `<head>`, not body) | WARN | Usability |

---

## 6. Delete-Data Page (Google optional URL)

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 6.1 | **Stray text** | No visible "meta-viewport…" or "title:" text in the rendered body (meta tags must be in `<head>`). Report the template line causing it | CRITICAL | Google (functional page) |
| 6.2 | App + developer name | Same as 5.2 | CRITICAL | Google |
| 6.3 | **In-app paths match the app** | For each path on the page (photos, food logs, posts/comments, schedules, profile) cite the screen file + the actual button/menu labels. Any path that doesn't exist or uses wrong labels → CRITICAL | CRITICAL | Accuracy |
| 6.4 | **Dose logs deletable** | App UI + API allow deleting individual dose logs / regimens. Report file:line. If deletable, the page must list the path; if not, page must offer the email route for them | CRITICAL | Google |
| 6.5 | **Measurements & weight logs deletable** | Same as 6.4 for measurements and weight logs | CRITICAL | Google |
| 6.6 | Email route | Requests must come from the account email; timeframe stated | WARN | Google |
| 6.7 | Retention + timeframe | Same values as Section 5 | CRITICAL | Google |

---

## 7. Deletion Code Matches the Pages

| ID | Check | Pass criteria | Severity |
|---|---|---|---|
| 7.1 | In-app deletion is hard delete | Deletes auth user + cascades all user tables + Cloudinary media (cite files) | CRITICAL |
| 7.2 | Apple token revoke | On deletion of Sign in with Apple users, Apple `auth/revoke` is called with a stored token; failures retried/logged | CRITICAL |
| 7.3 | Timing claim | If pages say "deleted right away" for in-app deletion, verify the code deletes synchronously; if there is a grace period/purge job, pages must say so | CRITICAL |
| 7.4 | Backups/log claims | Any retention period stated on pages is supported by config (Supabase plan backups, Vercel log retention) → MANUAL if not visible in code | MANUAL |
| 7.5 | Deletion record | Report what `account_deletion_requests` / deletion log stores (should be email + dates only, no health data) and whether anything purges it after the stated period | WARN |

---

## 8. Store-Form Consistency

Using the Section 3.1 inventory, produce the answers the stores need and flag conflicts with the policy.

| ID | Check | Pass criteria | Severity |
|---|---|---|---|
| 8.1 | Apple App Privacy mapping | Table: Apple data type (Name, Email, Health, Photos, Other User Content, User ID, Device ID, Other Data, Diagnostics?) → collected? → linked? → purpose. Must match the policy | CRITICAL |
| 8.2 | Google Data safety mapping | Table: Google type (Name, Email, User IDs, Other info (gender), Health info, Photos, Other UGC, Device IDs, App interactions?, Diagnostics?) → required/optional → purpose. Must match the policy | CRITICAL |
| 8.3 | Encryption in transit | True only if cleartext is disabled and every endpoint is HTTPS (cite config) | CRITICAL |
| 8.4 | Data shared | Only service providers + user-initiated community posts → "No data shared" is valid. Report any other transfer | CRITICAL |

---

## 9. Hosting & URLs

| ID | Check | Pass criteria | Severity |
|---|---|---|---|
| 9.1 | Final URLs | Report which URLs the code/config uses for Privacy, Terms, Delete-account, Support. Recommended: `https://myerarx.com/privacy-policy`, `/terms`, `/delete-account`, `/contact` (redirects to Vercel acceptable) | WARN |
| 9.2 | Typo domain | Flag `myerax-legal-...` (missing "r") anywhere in code/config as WARN | WARN |
| 9.3 | Not a PDF | Privacy/Terms served as HTML pages, not PDF | CRITICAL |
| 9.4 | Public | Pages load without login | CRITICAL |

---

## 10. Quick Search Patterns (read-only)

```
rg -n -i "privacy|terms|delete-account|delete-data|legal" apps docs packages --glob '!node_modules'
rg -n -i "My Era-RX|My Era RX|MyEraRx|My Era Rx" apps docs packages
rg -n -i "minimum age|at least 13|at least 16|at least 18|under 13|age of majority|guardian" apps docs packages
rg -n -i "reasonable period|as soon as possible|within [0-9]+ days" apps docs packages
rg -n -i "\[COMPANY|YOURDOMAIN|\[CONFIRM|TODO|lorem|example\.com|TBD" apps docs packages
rg -n -i "meta-viewport|title:" apps/api
rg -n -i "account_deletion_requests|deletion-request|delete-account|deleteUser|auth/revoke" apps supabase
rg -n -i "report|block|hidden_members" apps/mobile apps/api
rg -n -i "cloudinary|expo-server-sdk|exp.host|resend|sendgrid|ses|smtp|openfoodfacts|fdc|usda" apps packages .env.example
rg -n -i "ip|user-agent|logger|morgan|pino|winston|sentry" apps/api
rg -n -i "gender|display_name|full_name|author_name" apps supabase
```

---

## 11. REQUIRED REPORT FORMAT

### A. Summary
- Counts: PASS / WARN / CRITICAL / UNVERIFIED / MANUAL / N/A
- Verdict: `READY TO PUBLISH` (0 CRITICAL, 0 UNVERIFIED) / `NOT READY`
- Top 10 issues (one line each, with ID)

### B. ❌ CRITICAL findings
```
[ID] Title
Evidence: path/file:line — quote or description
Why it fails:
What needs to change (description only — DO NOT implement):
```

### C. ⚠️ WARN findings (same format, short)

### D. ❓ UNVERIFIED and 🧑 MANUAL items (what's missing, where you looked / who must answer)

### E. Full results table (every ID, in order)
| ID | Check | Status | Evidence | Note |

### F. Inventories
1. Legal page sources (Section 1)
2. Every app-name / operator / age / timeframe statement found (Section 2)
3. Data inventory vs. policy (3.1)
4. Vendors detected vs. named (3.6)
5. Terms promises vs. implemented features (4.8–4.13)
6. Deletion: what the code deletes vs. what the pages say (5.7, 7.1)
7. Apple App Privacy + Google Data safety mapping (8.1, 8.2)

---

**Reminder to the auditor: validation only. Make NO changes to the codebase.**
