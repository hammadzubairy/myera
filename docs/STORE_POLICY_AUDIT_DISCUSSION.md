# My Era Rx — App Store & Play Store Policy Audit Discussion

> **Date:** December 5, 2026  
> **Mode:** Evidence-based policy audit against official Apple and Google docs + this codebase  
> **Verdict: DO NOT SUBMIT TODAY** until blockers B1–B7 are fixed and live URLs redeployed  
> **Auditor note:** User asked for Claude; Claude weekly quota was exhausted. Same brief was run with Grok against official guidelines. Findings below.

**Related docs**

- [APP-OVERVIEW.md](./APP-OVERVIEW.md)
- [STORE_SUBMIT_CHECKLIST_VERIFICATION.md](./STORE_SUBMIT_CHECKLIST_VERIFICATION.md)
- [LEGAL_PAGES_AUDIT_REPORT.md](./LEGAL_PAGES_AUDIT_REPORT.md)
- [STORE_READINESS_AUDIT_REPORT.md](./STORE_READINESS_AUDIT_REPORT.md)
- [ADMIN_STAFF_ACCESS_INVENTORY.md](./ADMIN_STAFF_ACCESS_INVENTORY.md)
- Confirmed legal HTML: `docs/html files/privacy.html`, `terms.html`, `delete-account.html`

---

## 1. App overview (what we told the auditor)

**My Era Rx** is the clinic member companion app for My Era Rx patients. Bundle / package: `com.myerarx.app`.

| Layer | Stack |
|---|---|
| Mobile | Expo / React Native (Expo Router) |
| API | Express on Vercel |
| Auth / DB | Supabase |
| Photos | Cloudinary |
| Push | Expo Push + local injection reminders |
| Admin | Vite React console (`role = admin`) |

### What the app does

- **Today / dosing** — dose regimens, dose logs, injection schedules, reminders
- **Progress** — weight, body measurements, progress photos (compare/crop)
- **Food** — meal diary, calorie goal, Open Food Facts + USDA FoodData Central
- **Community** — Women’s / Men’s peer feed; posts, comments, likes; guidelines gate; report/hide/block
- **Clinic** — announcements (optional push)
- **Auth** — email/password, Google, Sign in with Apple
- **Account** — in-app hard delete; web deletion request page for Play

### What it is not

- Not a medical device
- Does not diagnose, treat, cure, or prevent any condition
- Does not give dosing or medical advice
- No ads / analytics SDKs / HealthKit / Health Connect

### Agreed store values (must match everywhere)

| Item | Required value |
|---|---|
| App name | **My Era Rx** (not “My Era-RX”) |
| Legal entity | **My Era RX LLC** |
| Address | 7901 4th St N, Suite 300, St. Petersburg, FL 33702 |
| Support | Support@myerarx.com |
| Bundle / package | com.myerarx.app |
| Minimum age | **18+** |
| Countries | United States only |
| Devices | iPhone + Android phones (no iPad) |
| Deletion timeframe | **Within 30 days** |
| Privacy URL | https://myerax-legal-rkf5.vercel.app/privacy/ |
| Terms URL | https://myerax-legal-rkf5.vercel.app/terms/ |
| Delete account URL | https://api-my-era-rx.vercel.app/legal/delete-account |
| Delete data URL | https://api-my-era-rx.vercel.app/legal/delete-account#delete-data |

---

## 2. Official policies used

### Apple

| Topic | Official source |
|---|---|
| Full Review Guidelines | https://developer.apple.com/app-store/review/guidelines/ |
| Account deletion 5.1.1(v) | https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/ |
| Sign in with Apple token revoke | https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple |
| App Privacy labels | https://developer.apple.com/app-store/app-privacy-details/ |

**Most relevant Apple sections for this app**

- **1.2 User-Generated Content** — filter objectionable material; report mechanism; block abusive users; published contact info
- **5.1.1 Privacy** — privacy policy in metadata + in-app; disclose collection, sharing, retention, deletion; request only needed permissions
- **5.1.1(v) Account deletion** — in-app delete of account + associated data (including UGC)
- **5.1.3 Health** — health data not for ads/marketing/data mining; sensitive handling
- **4.8 Sign in with Apple** — if third-party login is offered, Apple must be offered too (iOS)
- **2.1 / 2.3** — binary must work; listing/metadata accurate; name consistency

### Google Play

| Topic | Official source |
|---|---|
| User Data (privacy, deletion) | https://support.google.com/googleplay/android-developer/answer/10144311 |
| Account deletion (web + in-app) | https://support.google.com/googleplay/android-developer/answer/13327111 |
| User-Generated Content | https://support.google.com/googleplay/android-developer/answer/9876937 |
| Health Content and Services | https://support.google.com/googleplay/android-developer/answer/16679511 |

**Most relevant Play requirements for this app**

- Public HTTPS privacy policy (not PDF); Data safety form accurate
- Account deletion **in-app and via a web URL** entered in Play Console; deleting the account deletes associated data
- UGC: terms acceptance, prohibited-content rules, report content + users, block users, ongoing moderation
- Health apps declaration; not-a-medical-device disclaimer in listing; unused permissions removed
- Target API / 16 KB / no unused dangerous permissions (mic, etc.)

---

## 3. Store / console questions this app will face

### App Store Connect — App Privacy (expected answers)

| Category | Collected? | Notes |
|---|---|---|
| Contact info (name, email) | Yes | Account; linked to identity; not tracking |
| Health & Fitness | Yes | Doses, weight, measurements, food, injection schedule — user-entered; app functionality; **not** for ads ([5.1.3](https://developer.apple.com/app-store/review/guidelines/)) |
| Photos | Yes | Profile, progress, post images |
| User ID | Yes | Supabase / Apple / Google subject |
| Product interaction | Yes | Posts, likes, reports |
| Diagnostics (device/OS/app version) | **No** | App does not store these — live old privacy wrongly claimed them |
| Location | No | EXIF stripped from photos |
| Advertising data / tracking | No | No ads SDK |
| Financial | No | — |

**Age rating:** medical/treatment info + UGC + possible body photos → expect **17+**. Not a kids app.

### Play Console — Data safety (expected)

| Type | Collected | Shared | Optional | Deleted with account |
|---|---|---|---|---|
| Name, email | Yes | Processors (Supabase, email) | No | Yes in-app; web only after B2 |
| Photos | Yes | Cloudinary; community photos to peers | Optional | Yes |
| Health | Yes | Processors only | Some logs skippable | Yes |
| Messages (posts/comments) | Yes | Other members in community | Yes | Yes |
| Device / other IDs | Push token | Expo | Notifications optional | Yes |
| Location | No | — | — | — |
| Ads ID | No | — | — | — |

Encryption in transit: yes once cleartext/localhost fixed (B6). Users can request deletion: yes once web path is real (B2).

### Play Console — other declarations

- **Health apps declaration:** personal tracking; not a regulated medical device; disclaimer in description; privacy URL
- **UGC:** yes — text + photos to gender community; must answer honestly about report/block/moderation
- **Ads / Designed for Families:** no
- **Target audience:** 18+
- **Account deletion URL:** deployed delete page that actually deletes (B2)
- **Target API:** 36 (deadline already passed Aug 31, 2026 — confirm AAB)

### Both stores — listing / review notes

- Name **My Era Rx**, seller **My Era RX LLC**, support email, US only
- Description must say **not a medical device** / not diagnosis-treatment-cure-prevention; consult a clinician
- Review notes: clinic member app; test account; where to find report, block, Me → Delete account; Privacy/Terms URLs
- Screenshots: phones only (assets under `docs/playstore catalog/`)

---

## 4. What currently PASSES

| Area | Evidence | Policy |
|---|---|---|
| Bundle / package | `apps/mobile/app.json` → `com.myerarx.app` | Identity |
| Sign in with Apple next to Google (iOS) | `welcome.tsx` Apple + Google buttons | Apple 4.8 |
| In-app hard account delete | Me → Delete account; `DELETE /account` + Cloudinary purge + `auth.admin.deleteUser` | Apple 5.1.1(v) |
| Legal accept API | `POST /me/accept-legal`; `legalVersions.ts` | Consent record (if migration applied) |
| Medical disclaimer (partial) | Onboarding + Help & About | Google Health / Apple health framing |
| Support contact in-app | Help & About → Support@myerarx.com | Apple 1.2 contact |
| UGC text filter | `contentFilter.ts` | Apple 1.2 / Play UGC |
| Community guidelines gate | accept before post/comment | Play UGC terms acceptance |
| Report **post** + hide/block author | `community.tsx`, `POST .../report`, hide member | Partial Apple 1.2 / Play UGC |
| Admin can remove posts + destroy media | `admin.ts` remove action | Moderation |
| EXIF / location stripped | `photos.ts` `exif: false` | Matches privacy claim |
| Local injection reminders generic | No drug/dose on lock screen | Privacy / health sensitivity |
| No ads SDK / no HealthKit | `package.json` | Privacy labels |
| Admin cannot read health logs / progress photos via admin UI/RLS | `ADMIN_STAFF_ACCESS_INVENTORY.md` | Least privilege |
| Confirmed legal HTML (repo) | `docs/html files/*` — 18+, LLC, 30 days, vendors, 911, zero tolerance, Apple section | Source of truth **to publish** |

---

## 5. BLOCKERS (will cause rejection or policy fail)

### B1 — Live Privacy / Terms / delete URLs are still the old policy

**Fetched live (Dec 5, 2026):**

| URL | What’s live |
|---|---|
| https://myerax-legal-rkf5.vercel.app/privacy/ | **My Era-RX**, under **13**, vague retention, incomplete vendors, overclaims diagnostics |
| https://myerax-legal-rkf5.vercel.app/terms/ | **13+**, no 911, no zero-tolerance, no Apple EULA section, vague moderation timing |
| https://api-my-era-rx.vercel.app/legal/delete-account | **My Era-RX**, “as soon as possible”, old copy |

Confirmed HTML + in-app `legalDocs.ts` already have the agreed copy. App still opens **local** `/legal/privacy` and `/legal/terms` (`sign-up.tsx`, `welcome.tsx`, `me.tsx`, `help-about.tsx`), not hosted HTTPS.

**Rules:** Apple 5.1.1(i); Google User Data + Health (public accurate privacy URL).

**Fix**

1. Correct staff-visibility and “delete any item” wording before publish (see S1 / S2)
2. Deploy Privacy + Terms HTML to legal host
3. Deploy API so `/legal/delete-account` matches local `apps/api/src/app.ts`
4. In-app: `Linking.openURL` to hosted HTTPS Privacy/Terms
5. Re-fetch all three URLs and confirm 18+, My Era RX LLC, 30 days, vendors, 911, Apple section

---

### B2 — Web deletion does not delete; page claims a confirmation email

- `POST /account/deletion-request` only inserts a row and returns “check your email for a confirmation link”
- No email / token flow implemented
- Admin “Mark completed” only flips status — does **not** run the hard purge
- No rate limit on the public POST

In-app delete **does** hard-delete (Apple OK). Play requires a **working** outside-the-app deletion path.

**Rules:** [Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111); User Data; Apple FAQ on Sign in with Apple / deletion transparency.

**Fix**

1. Email a single-use confirmation link (makes HighLevel line in privacy true)
2. On confirm, run the same purge as `DELETE /account` for that email
3. Rate-limit by IP + email
4. Admin “complete” must only succeed after purge (or trigger purge)

---

### B3 — Sign in with Apple tokens never stored → revoke is a no-op

- `welcome.tsx` uses `signInWithIdToken` with identity token only; authorization code discarded
- `appleRevoke.ts` looks for a refresh token, warns, returns
- Account deletion still proceeds without revoke

**Rules:** Apple 5.1.1(v) FAQ; [TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple).

**Fix**

1. Send `credential.authorizationCode` to API; exchange; store refresh token server-side
2. On delete, call Apple `/auth/revoke` before `deleteUser`
3. Set `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_CLIENT_ID`, `APPLE_PRIVATE_KEY` on API
4. Failed revoke for Apple-linked users → retry, not silent ignore

---

### B4 — Community photos go live immediately; cannot report comments or members

- Composer copy: “Posts with photos are reviewed before they appear…”
- API inserts posts as `moderation_status: 'approved'` immediately
- Text keyword-filtered; images not reviewed
- Report exists **only for posts**; no report-comment / report-member
- Terms / legalDocs claim you can report any post, comment, or member

**Rules:** Apple 1.2; [Play UGC](https://support.google.com/googleplay/android-developer/answer/9876937) (report content **and** users for this community type).

**Fix (product choice required — see §8)**

- **Option A:** Pre-moderate photo / before-after posts until admin approves  
- **Option B (faster today):** Fix false “photos are reviewed” copy + add report comment + report member + admin queue support  
- Keep block; Help contact already OK

---

### B5 — Product says 18+; nothing checks age; live terms still 13+

- Email sign-up: email + password only
- Apple/Google: `acceptLegal` then continue — no age control
- Onboarding: name, photo, height, weights, gender — no DOB / “I am 18”

**Rules:** Age rating + Health policies; shipping an 18+ policy without enforcement + live 13+ page is inconsistent and risky for a body-photo health community.

**Fix**

1. “I am 18 or older and live in the United States” checkbox on email sign-up and before Apple/Google continue
2. Persist with legal acceptance; block onboarding if missing
3. Publish 18+ Privacy/Terms (B1)

---

### B6 — Store build can ship localhost API + cleartext HTTP

- `api.ts` falls back to `http://127.0.0.1:3001` if `EXPO_PUBLIC_API_URL` unset
- `eas.json` production has no `env` block
- `app.json` `usesCleartextTraffic: true`

**Rules:** Apple 2.1 (binary must work), 1.6 (secure transport); Google User Data secure handling.

**Fix**

1. Production EAS env: HTTPS API URL, Supabase URL/anon key, Google client IDs
2. `usesCleartextTraffic: false`
3. In release, refuse to start if API URL is not `https://`

---

### B7 — Image picker will request the microphone

- `expo-image-picker` config lacks `microphonePermission: false`
- Plugin can inject `NSMicrophoneUsageDescription` + `RECORD_AUDIO`
- App never records audio

**Rules:** Apple 5.1.1 (only needed permissions); Google permissions / Health unused-permission removal.

**Fix**

1. `"microphonePermission": false` on image-picker plugin
2. Block `RECORD_AUDIO` and `SYSTEM_ALERT_WINDOW` in Android config
3. Confirm absent on production AAB; do not request `READ_MEDIA_IMAGES` if only system picker is used

---

## 6. Same-day SHOULD-FIX

| ID | Issue | Why | Fix |
|---|---|---|---|
| S1 | Privacy overstates what clinic staff see (gender, profile photo, comments/reports vs admin UI reality) | Apple 5.1.1(i) disclosures must match | Align privacy paragraph with `ADMIN_STAFF_ACCESS_INVENTORY.md`; stop returning unused fields/raw media where wrong |
| S2 | “Delete any item in the app” is false (no UI for photo/dose/weight/measurement delete) | Same | Match delete-account `#delete-data` language: in-app vs email within 30 days |
| S3 | Home-screen / strings still **My Era-RX** (`app.json`, permissions, sign-in, help, onboarding, server push) | Apple 2.3 metadata accuracy | Rename to **My Era Rx** everywhere user-facing |
| S4 | `supportsTablet: true` | Agreed phones-only; iPad layout risk (4.0) | `supportsTablet: false` |
| S5 | Announcement pushes; no in-app Announcements toggle though policy says you can turn them off | Policy accuracy / Apple 4.5.4 if promotional | Add Me toggle bound to `notification_prefs.announcements` |
| S6 | Onboarding disclaimer missing 911; still says My Era-RX | Health framing | Match Terms: not medical + call 911 |
| S7 | `acceptLegal` can fail silently; legal-acceptance migration may be unapplied | Consent record | Apply migrations; block if accept-legal fails |
| S8 | No app-level `PrivacyInfo.xcprivacy` / `ios.privacyManifests` | Apple privacy report | Add collected-data types + required-reason APIs used |
| S9 | Apple button tappable on Android then bails | Broken control on Play build | Render Apple only when `Platform.OS === 'ios'` |
| S10 | Community shows `full_name` from “Full name” field | Peers see legal name; policy says display name | Relabel + show first name / display name in feed |
| S11 | Admin: no MFA; “complete” doesn’t delete; thin audit trail | Ops risk for 24h moderation promise | Wire purge; MFA; audit log |

---

## 7. MANUAL console / human steps (cannot be coded alone)

Do these **after** B1–B7 are in the binary and live URLs.

### Both stores

- [ ] Listing name **My Era Rx**; developer **My Era RX LLC**; support email; Privacy URL = deployed page; US only
- [ ] Store description: not a medical device; no diagnose/treat/cure/prevent; consult clinician
- [ ] Phone-only screenshots from `docs/playstore catalog/`
- [ ] Apply Supabase migrations (`store_readiness_hardening`, `legal_acceptance`)
- [ ] Confirm production EAS env; clean-device test: sign up → dose → post → report → block → delete account
- [ ] Staff a 24-hour report queue (Terms promise)

### App Store Connect

- [ ] Build with required iOS SDK / Xcode (confirm EAS build log)
- [ ] Age rating: medical info + UGC → expect 17+
- [ ] Sign in with Apple capability, Services ID, key, server-to-server notifications; API env for revoke (B3)
- [ ] App Privacy labels match §3 table (no tracking, no ads, no precise location)
- [ ] Export compliance: HTTPS / exempt encryption (`ITSAppUsesNonExemptEncryption` false if needed)
- [ ] Review notes: clinic member app; test account; report/block/delete paths; Privacy/Terms URLs
- [ ] iPhone only after S4

### Play Console

- [ ] Confirm AAB **target API 36** + 16 KB alignment
- [ ] Target audience 18+; not Designed for Families; Ads: no; Advertising ID: no
- [ ] Data safety per §3; deletion URL = **working** deployed delete page (B2)
- [ ] Health apps declaration + listing disclaimer
- [ ] UGC / content rating questionnaire answered honestly after B4
- [ ] Google OAuth Android + iOS clients; SHA-1 of Play app-signing key in Supabase
- [ ] US-only countries; phone form factor

### Email

- [ ] Supabase SMTP / HighLevel actually sending sign-up + deletion-confirm mail
- [ ] Do not claim confirmation email in Privacy until it works

---

## 8. Open decisions (needed before implementation)

### Deploy access

Live legal + API URLs must update or review fails.

| Choice | Meaning |
|---|---|
| Deploy both today | Legal host + `api-my-era-rx` |
| API only | Someone else owns `myerax-legal-rkf5` |
| Neither | Need credentials first |
| Agent deploys | Via Vercel CLI/MCP if projects are linked |

### Community photos (B4)

| Option | Approach | Speed |
|---|---|---|
| **A** | Pre-moderate photo / before-after posts until admin approves | Larger change; matches current composer copy |
| **B** | Fix false “photos are reviewed” copy + add report comment + report member | Faster for submit today |

---

## 9. Recommended same-day fix order

```mermaid
flowchart TD
  start[Start same-day submit track] --> legalFix[Fix S1/S2 wording in confirmed HTML]
  legalFix --> deployLegal[Deploy Privacy + Terms + API delete page]
  deployLegal --> appConfig[B6/B7/S3/S4: name, tablet, cleartext, mic, EAS env]
  appConfig --> ageGate[B5: 18+ US checkbox]
  ageGate --> legalLinks[B1: open hosted HTTPS Privacy/Terms]
  legalLinks --> webDelete[B2: confirm email + purge + rate limit]
  webDelete --> appleRevoke[B3: store Apple refresh + revoke on delete]
  appleRevoke --> ugc[B4: Option A or B]
  ugc --> shouldFix[S5-S11 as time allows]
  shouldFix --> build[EAS production iOS + Android]
  build --> verify[Re-fetch live URLs + device smoke test]
  verify --> consoles[Fill ASC + Play questionnaires]
  consoles --> submit[Send for review]
```

**Priority:** B1 deploy → B6/B7 build config → B5 age gate → B2 web delete → B3 Apple revoke → B4 UGC → rename/S4 → build → consoles.

---

## 10. Honest submit readiness summary

| Area | Status |
|---|---|
| In-app account deletion | Pass |
| Play web deletion that actually deletes | Fail (B2) |
| Live Privacy/Terms accurate + 18+ | Fail (B1) |
| In-app links to hosted HTTPS legal | Fail (B1) |
| Sign in with Apple offered (iOS) | Pass |
| Sign in with Apple token revoke | Fail (B3) |
| UGC filter + block + report post | Partial pass |
| Report comment + report member | Fail (B4) |
| Photo pre-review vs copy | Fail (B4) |
| 18+ gate | Fail (B5) |
| Production HTTPS / no localhost fallback | Fail (B6) |
| No unused mic permission | Fail (B7) |
| Health data not sold / not for ads | Pass (code + confirmed policy) |
| Admin isolation of health logs | Pass |
| Store consoles filled | Manual — not started |

**Bottom line:** Confirmed legal copy and several core product paths are ready in the repo, but **live URLs, web deletion, Apple revoke, age gate, UGC reporting gaps, and production build config** are still submission blockers. Do not paste store URLs or Send for review until B1–B7 are done and verified live.

---

*When every blocker is fixed, live URLs re-fetched clean, production builds smoke-tested, and console questionnaires match §3: Play → Send for review; App Store Connect → Add for Review → Submit.*
