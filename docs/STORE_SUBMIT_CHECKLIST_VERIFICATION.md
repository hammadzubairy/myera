# Store Submit Checklist Verification

> **Mode:** READ-ONLY verification of the pre-submit checklist against the repo and live legal URLs.  
> **Date:** December 5, 2026  
> **Verdict: do not Send for review.**

Many “Blocks review” boxes stay unticked. Live legal URLs still serve **old** copy. Confirmed HTML is in `docs/html files/` and partly in local `apps/api/src/app.ts`, but **not** what Privacy/Terms/delete live URLs return today.

**Agreed-values spot-check:** name still **My Era-RX** in `app.json` / Android; age **18** is in in-app `legalDocs.ts` but not gated; live Privacy/Terms still say **13+** / **My Era-RX**.

---

## Agreed values (must match everywhere)

| Item | Required value | Repo / live status |
|---|---|---|
| App name | My Era Rx | ❌ Still **My Era-RX** in `app.json`, Android strings, settings.gradle |
| Legal entity / publisher | My Era RX LLC | ✅ In confirmed HTML / legalDocs; ⚠️ missing/wrong on live delete pages |
| Bundle ID / package | com.myerarx.app | ✅ `app.json` |
| Support email | support@myerarx.com | ⚠️ Often `Support@myerarx.com` (case differs) |
| Website | myerarx.com | ✅ referenced in legal docs |
| Minimum age | 18+ | ⚠️ Text in legalDocs; live Privacy/Terms still 13+; **no age gate** |
| Countries | United States only | 🧑 MANUAL (store consoles) |
| Devices | iPhone + Android phones only | ❌ `supportsTablet: true` |
| Deletion timeframe | Within 30 days | ⚠️ In confirmed/local API copy; live delete still “as soon as possible” |
| Privacy Policy | myerax-legal-rkf5.vercel.app/privacy/ | ❌ Live content is old |
| Terms | myerax-legal-rkf5.vercel.app/terms/ | ❌ Live content is old |
| Delete account | api-my-era-rx.vercel.app/legal/delete-account | ❌ Live content is old |
| Delete data | api-my-era-rx.vercel.app/legal/delete-data | ❌ Live content is old |

---

## Code fixes — Blocks review

| Item | Tick? | Evidence |
|---|---|---|
| App name **My Era Rx** under icon | ❌ | `apps/mobile/app.json:3` `"My Era-RX"`; `android/app/src/main/res/values/strings.xml:2` `My Era-RX`; `android/settings.gradle` `My Era-RX` |
| `supportsTablet: false` | ❌ | `app.json:11` `supportsTablet: true` |
| `usesCleartextTraffic: false` + no prod localhost fallback | ❌ | `app.json:28` `true`; `apps/mobile/src/lib/api.ts:5` fallback `http://127.0.0.1:3001`; debug manifests also force cleartext |
| `eas.json` production env (API/Supabase/Google) | ❌ | `eas.json:20-24` only `app-bundle` — **no** `env` block |
| Android: no RECORD_AUDIO / SYSTEM_ALERT_WINDOW / READ_MEDIA / AD_ID | ❌ | `android/app/src/main/AndroidManifest.xml:6-7` has **RECORD_AUDIO** and **SYSTEM_ALERT_WINDOW** |
| iOS: no mic; clear camera/photos/Face ID strings | ⚠️ | Camera/photos strings exist but still say **My Era-RX** (`app.json:51-52`); no Face ID string found; no PrivacyInfo.xcprivacy in repo |
| PrivacyInfo.xcprivacy / privacyManifests | ❌ | No `PrivacyInfo.xcprivacy`; no `ios.privacyManifests` in `app.json` |
| 18+ gate + separate health-data consent checkbox | ❌ | `sign-up.tsx` email/password only; no DOB/age/health consent |
| Sign in with Apple wherever Google shows | ✅ (welcome) | `welcome.tsx:228-242` Apple + Google; Apple iOS-only path at `:66-77` |
| In-app hard delete | ✅ | `apps/api/src/routes/account.ts:69-78` + cascades; UI `me.tsx` Delete account |
| Save Apple refresh token + revoke on delete | ❌ | Sign-in uses `signInWithIdToken` only (`welcome.tsx:84-87`); revoke looks for token and often warns (`appleRevoke.ts:38-51`) |
| Report post / comment / member + block | ❌ | Report **post** + hide/block only; no report-comment / report-member |
| Community shows display name, not full legal name | ❌ | Feed uses `full_name` as `author_name` (`community.ts` + profiles) |
| In-app Privacy/Terms open **hosted** HTTPS | ❌ | Still `router.push('/legal/privacy'|'/legal/terms')` (`sign-up.tsx`, `me.tsx`, `help-about.tsx`, `welcome.tsx`) |
| `legalDocs.ts` not old 13+ / Nov 26 | ✅ text | `legalDocs.ts` is Dec 4 / 18+ / My Era Rx — but **shown locally**, not via hosted URLs |
| Onboarding: not medical + clinic + **911** | ❌ | Disclaimer lacks 911 (`onboarding/profile.tsx:322-328`); still says **My Era-RX** |
| Web deletion: confirmation email + rate limit | ❌ | Page/API **claim** confirmation (`account.ts:106`); insert-only, no email/token; no rate limiter |

---

## Code fixes — Should fix

| Item | Tick? | Evidence |
|---|---|---|
| Lock-screen notifications no drug/dose | ✅ / ⚠️ | Local: generic (`injectionReminders.ts:34-35`); server push still “Open **My Era-RX**…” (`reminders.ts:87-93`) |
| Announcements/reminders off in app | ✅ | Me notification toggles (`me.tsx`) |
| Progress photos blurred until tap | ❌ | No blur gate found |
| Admin MFA + noindex + audit log | ❌ | Password login; no MFA/AAL2; no audit table |
| No HIPAA-compliant claims in product UI | ✅ (app) | Only in docs/comments, not user-facing marketing copy in app |

---

## Admin console (from admin access audit, Dec 5)

| Item | Tick? | Evidence |
|---|---|---|
| Report/moderate comments & members | ❌ | Post reports only (`admin.ts:17-42`; no comment/member report) |
| “Mark completed” actually deletes account | ❌ | Status update only (`admin.ts:167-177`) |
| Moderators see signed post images | ❌ | UI “Contains media” (`apps/admin/src/App.tsx:566-569`) |
| Stop raw photo URLs; send signed | ❌ | `admin.ts:94-95` returns raw URLs |
| Remove gender from `/admin/members` | ❌ | Still selected (`admin.ts:184`) |
| MFA AAL2 for admin | ❌ | Not in `middleware/auth.ts` |
| Admin audit log table | ❌ | Only `reviewed_by` / `processed_by` fields |

**Confirmed OK from admin inventory:** staff cannot reach members’ tracking data or progress photos via admin UI/routes; RLS has no admin policy on health tables. See `docs/ADMIN_STAFF_ACCESS_INVENTORY.md`.

---

## Optional

| Item | Tick? | Note |
|---|---|---|
| Per-item photo/dose/weight/measurement delete | ❌ | Email route is the fallback; photo delete API exists but **no UI** |

---

## Build requirements / Play / ASC / Google OAuth / Apple / Email

**🧑 MANUAL** — console/portal/device checks not verifiable from this repo alone.

Code-side notes:

- Production AAB profile exists (`eas.json`) but env not set there.
- Bundle/package `com.myerarx.app` ✅ in `app.json`.
- Target API 36 / 16KB / Xcode 26 / version bumps: **UNVERIFIED** until a build artifact is inspected.
- Play Console listing name, Advertising ID, tags, minors restrict: **MANUAL**.
- App Store Connect age rating, privacy labels, screenshots, review notes: **MANUAL**.
- Google OAuth iOS/Android clients + Supabase authorized client IDs: **MANUAL**.
- Apple Sign in with Apple keys, APNs, Team API key: **MANUAL**.
- GoHighLevel SMTP / Supabase custom SMTP / email templates: **MANUAL**.

---

## Legal pages (live vs required)

| Item | Tick? | Evidence |
|---|---|---|
| Privacy live = final Dec 4 / 18+ / vendors / 30-day | ❌ | Live still **My Era-RX**, **under 13**, GDPR bases, vague retention, no vendor table |
| Terms live = 18+ / 911 / zero tolerance / 24h / Apple § / FL | ❌ | Live still **13+**, no 911, no zero-tolerance phrase, “timely” only, no Apple EULA section |
| Delete-account live = new text | ❌ | Live still old “My Era-RX” + “as soon as possible” (local `app.ts` has new text — **not deployed**) |
| Delete-data updated | ❌ | Live still old paths (“Progress → Photos → delete”, “schedules”) |
| Confirmation email works | ❌ | Not implemented |
| No placeholders / public HTTPS | ⚠️ | Live loads public HTTPS; content is stale; repo confirmed HTML in `docs/html files/` is OK |
| Same URLs in app links | ❌ | App uses local `/legal/*` routes |

Confirmed source files (ready to publish, not live):

- `docs/html files/privacy.html`
- `docs/html files/terms.html`
- `docs/html files/delete-account.html`

---

## Final device test / re-run audits

| Item | Tick? |
|---|---|
| Fresh-install device matrix (TestFlight + Play internal) | 🧑 MANUAL |
| Re-run STORE + LEGAL audits → **0 CRITICAL** | ❌ — legal audit was **NOT READY**; this checklist still has many code CRITICALs |

Related reports:

- `docs/LEGAL_PAGES_AUDIT_REPORT.md`
- `docs/ADMIN_STAFF_ACCESS_INVENTORY.md`
- `docs/LEGAL_PAGES_AUDIT.md` / `docs/STORE_READINESS_AUDIT.md` (audit scripts)

---

## Highest-priority unticked blockers (code)

1. Rename **My Era-RX → My Era Rx** (`app.json`, Android `strings.xml`, settings.gradle, reminder copy, onboarding).
2. `supportsTablet: false`, `usesCleartextTraffic: false`, strip **RECORD_AUDIO** + **SYSTEM_ALERT_WINDOW**.
3. Privacy manifest; production `eas.json` env; no localhost API fallback in prod.
4. Age **18+** gate + separate health-data consent.
5. Hosted Privacy/Terms links; **deploy** new Privacy/Terms/delete pages (live ≠ confirmed).
6. Report comment + report member; Apple token persist/revoke; web deletion confirm + rate limit.
7. Admin: real account purge on complete; signed media for mods; MFA/audit.

---

*When every box in the submit checklist is ticked: Play → Send for review, and App Store Connect → Add for Review → Submit.*
