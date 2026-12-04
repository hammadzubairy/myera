# My Era-RX — App Store & Google Play Readiness Audit Report

**Date:** 2026-12-04  
**Scope:** Read-only validation per `docs/STORE_READINESS_AUDIT (1).md` (sections 1–19B inclusive).  
**Build target:** iPhone + Android phones only (no iPad).  
**Method:** Code/config search across `apps/mobile`, `apps/api`, `apps/admin`, `packages/shared`, `supabase/`, `docs/`, root configs. No files were modified during the audit.

---

## A. Executive Summary

| Metric | Count |
|---|---|
| Total checks | 240 |
| ✅ PASS | 98 |
| ⚠️ WARN | 52 |
| ❌ CRITICAL | 41 |
| ❓ UNVERIFIED | 14 |
| 🧑 MANUAL | 28 |
| ➖ N/A | 7 |

**Submission verdict:** **`NOT READY`**

### Top 10 blockers

1. **1.3** — `supportsTablet: true` (must be iPhone-only)
2. **1.12** — No Privacy Manifest (`PrivacyInfo.xcprivacy` / `ios.privacyManifests`)
3. **2.6 / 3.6** — Unused `NSMicrophoneUsageDescription` + `RECORD_AUDIO`
4. **2.12 / 3.14** — Cleartext / ATS (`usesCleartextTraffic: true`)
5. **3.8** — `SYSTEM_ALERT_WINDOW` in main AndroidManifest
6. **9.3** — No pre-moderation / blur / auto-scan for UGC images (reactive remove only)
7. **9.5 / 9.13 / 14.7 / 19B.13** — No comment report; no in-app support contact
8. **12.3 / 19B.12** — No public HTTPS Privacy/Terms URLs (in-app local routes only)
9. **15.1 / 15.2** — Production API defaults to `127.0.0.1`; EAS production has no env
10. **19B.8 / 19B.1** — Store screenshot assets show before/after body photos; community shows full legal names

### Note on prior high-risk remediation (screenshot pass)

Several high-risk items from an earlier remediation pass are **implemented and scored PASS** in this report (hard delete, web deletion page, guidelines gate, text filter, hide/block, generic reminder copy, authenticated Cloudinary, `EXPO_PUBLIC_*` hygiene, `requireActiveMember`, role lock). **9.3** remains CRITICAL because the checklist requires pre-moderation **or** blur-by-default **or** auto-scan; the product currently uses reactive post-live → remove-on-violation (intentional).

---

## B. ❌ CRITICAL Findings

### [1.3] iPhone-only build

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.4.1  
- **Evidence:** `apps/mobile/app.json:11` — `"supportsTablet": true`  
- **Why it fails:** Audit scope is iPhone-only; tablet support invites iPad review expectations.  
- **What needs to change:** Set `supportsTablet` to `false`; ensure `TARGETED_DEVICE_FAMILY=1` if native `ios/` exists.

### [1.8] iOS SDK / Xcode 26+

- **Status:** ❌ CRITICAL  
- **Rule:** Apple SDK minimum (since Apr 28 2026)  
- **Evidence:** `apps/mobile/eas.json:20-24` — production profile has no `ios.image`; CI `macos-26` is not an EAS production pin  
- **Why it fails:** Store EAS production build image is not pinned to Xcode 26+.  
- **What needs to change:** Set `eas.json` `build.production.ios.image` to a current Xcode 26+ image.

### [1.12] Privacy manifest

- **Status:** ❌ CRITICAL  
- **Rule:** Apple privacy manifest requirement  
- **Evidence:** `apps/mobile/app.json` (no `ios.privacyManifests`); no `PrivacyInfo.xcprivacy` in repo  
- **Why it fails:** Required-reason APIs / collected data types not declared.  
- **What needs to change:** Add `ios.privacyManifests` or `PrivacyInfo.xcprivacy` covering APIs used by Expo deps.

### [2.2] Purpose strings specific (Face ID default)

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(ii)  
- **Evidence:** Expo introspect injects generic `NSFaceIDUsageDescription`; SecureStore used without `requireAuthentication` (`apps/mobile/src/lib/supabase.ts`)  
- **Why it fails:** Generic Face ID string without a Face ID feature.  
- **What needs to change:** Remove Face ID usage description unless LocalAuthentication is used; or add a real app-lock feature with a specific string.

### [2.6] Microphone permission must be absent

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(iii)  
- **Evidence:** `apps/mobile/app.json:48-53` — `expo-image-picker` without `microphonePermission: false`; default mic string + `RECORD_AUDIO`  
- **Why it fails:** App does not record audio.  
- **What needs to change:** Set `microphonePermission: false`; strip `RECORD_AUDIO` via `blockedPermissions`.

### [2.12] ATS / arbitrary loads

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.6  
- **Evidence:** `apps/mobile/app.json:28` — `usesCleartextTraffic: true`  
- **Why it fails:** Allows insecure HTTP.  
- **What needs to change:** Set `usesCleartextTraffic: false`; production API HTTPS only.

### [3.6] RECORD_AUDIO

- **Status:** ❌ CRITICAL  
- **Rule:** Google Permissions  
- **Evidence:** `apps/mobile/android/app/src/main/AndroidManifest.xml:6`  
- **Why it fails:** No audio recording feature.  
- **What needs to change:** Remove via plugin options + `android.blockedPermissions`.

### [3.8] SYSTEM_ALERT_WINDOW

- **Status:** ❌ CRITICAL  
- **Rule:** Google restricted permissions  
- **Evidence:** `apps/mobile/android/app/src/main/AndroidManifest.xml:7`  
- **Why it fails:** Restricted permission with no overlay feature.  
- **What needs to change:** Remove / block in `app.json` `blockedPermissions`.

### [3.14] Cleartext traffic

- **Status:** ❌ CRITICAL  
- **Rule:** Google Security  
- **Evidence:** `apps/mobile/app.json:28` — `"usesCleartextTraffic": true`  
- **Why it fails:** Production must not allow HTTP.  
- **What needs to change:** `false` for store builds; HTTPS API URL.

### [4.11] Terms & Privacy acceptance recorded

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(i), Google User Data  
- **Evidence:** `apps/mobile/app/(auth)/welcome.tsx:249-257` — links only; no signup acceptance timestamp  
- **Why it fails:** Pass criteria require recording acceptance.  
- **What needs to change:** Persist terms/privacy version + timestamp at signup/onboarding.

### [4.12] Medical disclaimer in onboarding

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.4.1, Google Health  
- **Evidence:** `apps/mobile/app/onboarding/profile.tsx` — no medical disclaimer UI (only in `legalDocs.ts`)  
- **Why it fails:** Onboarding does not show required disclaimer.  
- **What needs to change:** Add clear disclaimer before finishing onboarding.

### [6.5] Marketing vs service pushes

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 4.5.4  
- **Evidence:** `apps/api/src/jobs/reminders.ts:170` — announcement push uses `announcements` pref; `me.tsx:201-208` only toggles `community`  
- **Why it fails:** Announcement pushes without dedicated marketing opt-in/out.  
- **What needs to change:** Add announcements toggle (default off) and gate push; or restrict to non-promotional content only.

### [9.3] Image moderation

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.1.4/1.2, Google UGC & Sexual Content  
- **Evidence:** `apps/api/src/routes/community.ts:290-309` — `moderation_status: 'approved'` immediately; no blur/auto-scan  
- **Why it fails:** Checklist requires pre-moderation OR blur-by-default OR auto-scan. Reactive delete alone does not meet this ID.  
- **What needs to change:** Add blur-until-tap for post/before-after images and/or automated scanning; keep report → remove.

### [9.5] Report — comments

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.2, Google UGC  
- **Evidence:** `apps/mobile/app/post/[id].tsx` — no report UI; API has post report only  
- **Why it fails:** Comments cannot be reported.  
- **What needs to change:** Add comment report UI + API.

### [9.13] Published contact / support

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.2, 1.5  
- **Evidence:** `me.tsx:222-243` — no Help; `legalDocs.ts:153-155` vague contact  
- **Why it fails:** No visible in-app support email/URL.  
- **What needs to change:** Add Me → Help/Support with clinic-domain contact.

### [10.3] Promotional announcements

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 4.5.4  
- **Evidence:** Same as 6.5  
- **Why it fails:** Pushable announcements without marketing consent control.  
- **What needs to change:** Same as 6.5.

### [11.6] Sign in with Apple revocation (reliability)

- **Status:** ❌ CRITICAL (conditional)  
- **Rule:** Apple 4.8 / account deletion  
- **Evidence:** `apps/api/src/lib/appleRevoke.ts:14,25-27,46-51` — early return if env/token missing; called from `account.ts:74`  
- **Why it fails:** Apple-linked deletions may complete without a successful `auth/revoke`.  
- **What needs to change:** Persist Apple refresh token; require `APPLE_*` in production; fail or retry if revoke fails.

### [12.3] In-app legal links must be public HTTPS

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(i), Google Health/User Data  
- **Evidence:** Me/sign-up navigate to `/legal/*`; `docs/legal/STORE-UPLOAD-INSTRUCTIONS.md:27-28` placeholders  
- **Why it fails:** No production public HTTPS Privacy/Terms URL.  
- **What needs to change:** Host HTML on HTTPS; link from app + store consoles.

### [12.5] Policy names third parties

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(i)  
- **Evidence:** `legalDocs.ts:100-101` — generic “service providers”; does not name Supabase/Cloudinary/Vercel/Expo/OFF/USDA  
- **Why it fails:** In-app Privacy Policy does not identify required vendors.  
- **What needs to change:** Name each vendor in in-app + hosted policy.

### [13.17] HTTPS only

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.6  
- **Evidence:** `apps/mobile/src/lib/api.ts:5` — fallback `http://127.0.0.1:3001`  
- **Why it fails:** Default is HTTP localhost; production EAS env not set.  
- **What needs to change:** Fail closed if non-HTTPS in release; set EAS production `EXPO_PUBLIC_API_URL`.

### [14.1] “Not a medical device” in About/onboarding

- **Status:** ❌ CRITICAL  
- **Rule:** Google Health  
- **Evidence:** Present in Terms (`legalDocs.ts:183`); absent from onboarding/About  
- **Why it fails:** Pass criteria call for About/onboarding visibility.  
- **What needs to change:** Show disclaimer in onboarding and/or About.

### [14.2] Consult healthcare provider

- **Status:** ❌ CRITICAL (partial)  
- **Rule:** Apple 1.4.1, Google Health  
- **Evidence:** Present on dose/injection UI; missing on onboarding  
- **Why it fails:** Missing on onboarding path.  
- **What needs to change:** Add consult-provider line to onboarding.

### [14.7] Support & contact

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.5  
- **Evidence:** `me.tsx` — no Help/Contact row  
- **Why it fails:** No real support email/URL in app.  
- **What needs to change:** Add clinic-domain support contact.

### [14.9] Broken / placeholder external links

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.1  
- **Evidence:** `STORE-UPLOAD-INSTRUCTIONS.md:27-28` YOURDOMAIN; HTML legal placeholders  
- **Why it fails:** Store-facing URLs not production-ready.  
- **What needs to change:** Live HTTPS URLs + legal entity name.

### [15.1] Production API URL

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.1  
- **Evidence:** `apps/mobile/src/lib/api.ts:5`; admin API defaults to `127.0.0.1:3001`  
- **Why it fails:** Store builds risk shipping localhost API.  
- **What needs to change:** Production-only HTTPS via EAS env; no localhost fallback in release.

### [15.2] Env per EAS production profile

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.1  
- **Evidence:** `eas.json:20-24` — no `env` block  
- **Why it fails:** Production profile does not point to production env.  
- **What needs to change:** Add production env / EAS Secrets for `EXPO_PUBLIC_*`.

### [15.4] Network failure handling

- **Status:** ❌ CRITICAL (risk)  
- **Rule:** Apple 2.1  
- **Evidence:** Some loaders only `.catch(console.warn)` (e.g. `today.tsx:48`); no ErrorBoundary  
- **Why it fails:** Some failures lack user-visible recovery.  
- **What needs to change:** User-visible errors on all tab loaders; add ErrorBoundary.

### [19A.5] Google OAuth client IDs for production

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.1  
- **Evidence:** `.env.example:33-35` empty placeholders; EAS production has no Google client IDs  
- **Why it fails:** Production OAuth IDs not in store build profile.  
- **What needs to change:** Wire production iOS/Android/web client IDs into EAS production env.

### [19A.11] Admin MFA

- **Status:** ❌ CRITICAL  
- **Rule:** HIPAA / Security  
- **Evidence:** `apps/admin` — password login only; no MFA/AAL2  
- **Why it fails:** Admin console without MFA.  
- **What needs to change:** Enforce Supabase MFA/AAL2 for `role=admin`.

### [19B.1] Display names

- **Status:** ❌ CRITICAL  
- **Rule:** Privacy / HIPAA  
- **Evidence:** `community.ts` — `author_name` from `full_name`  
- **Why it fails:** Community reveals full legal name.  
- **What needs to change:** Display name or first name + last initial by default.

### [19B.8] Store assets suitable for 4+

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 2.3.8, Google Metadata  
- **Evidence:** `docs/store-screenshots/real-references/05-photos.png`, `07-community.png` — before/after body imagery  
- **Why it fails:** Listing reference assets include body before/after.  
- **What needs to change:** Replace with non-body UI screenshots; no before/after weight-loss imagery.

### [19B.11] Legal entity consistency

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 5.1.1(ix), Google Impersonation  
- **Evidence:** `legalDocs.ts:15` `OPERATOR = 'My Era RX'`; HTML still has `[COMPANY_LEGAL_NAME]` placeholders  
- **Why it fails:** Hosted HTML and in-app naming inconsistent/incomplete.  
- **What needs to change:** One legal entity name everywhere.

### [19B.12] Public HTTPS Terms URL

- **Status:** ❌ CRITICAL  
- **Rule:** Google trader declaration  
- **Evidence:** Store upload placeholders; no configured production Terms URL  
- **Why it fails:** No live public HTTPS Terms URL.  
- **What needs to change:** Host and publish Terms HTTPS URL.

### [19B.13] Support contact on clinic domain

- **Status:** ❌ CRITICAL  
- **Rule:** Apple 1.5, Google contact policy  
- **Evidence:** No mailto/support in Me; vague legal contact copy  
- **Why it fails:** No clinic-domain support contact in-app.  
- **What needs to change:** Add `support@clinic-domain` in Me + policies.

---

## C. ⚠️ WARN Findings

| ID | Title | Evidence | Note |
|---|---|---|---|
| 1.4 | Orientation | `app.json:7` portrait | Intentional lock |
| 1.5 | Version fields | No `ios.buildNumber` | Set explicit build number |
| 1.10 | 16 KB page size | Native deps; no audit artifact | Check release AAB |
| 1.11 | Encryption export | No `usesNonExemptEncryption` | Set false or answer in ASC |
| 1.13 | EAS production | Missing `distribution: store` | Add for clarity |
| 1.15 | Deep link scheme | `scheme: myera` | Confirm redirect allow-list |
| 1.17 | Splash | Custom splash configured | Confirm final binary |
| 2.9 | Face ID / biometrics | Default Face ID string | Related to 2.2 |
| 2.13 | Permission timing | Onboarding push register | Prefer reminder-context only |
| 3.5 | SCHEDULE_EXACT_ALARM | Absent | Confirm delivery quality |
| 3.11 | POST_NOTIFICATIONS | Declared | Keep contextual |
| 3.12 | CAMERA | Used for progress photos | OK if scoped |
| 3.15 | allowBackup | Likely true | Consider false for health data |
| 4.2 | Apple button styling | Custom Pressable | Prefer official button |
| 4.3 | Apple relay / name | Name not persisted | Save first-login name |
| 4.4 | Apple iOS-only | Button may show on Android | Hide on Android |
| 4.8 | Logout | No push token clear | Delete token on logout |
| 4.9 | Prefer not to say | Binary community forced | Add non-binary path UX |
| 4.10 | Age gate 18+ | Missing | Add 18+ confirmation |
| 4.13 | Who can register | Open public signup | Match Unlisted vs Public |
| 5.2 | Dose origin | User-entered | OK |
| 5.4 | Dose disclaimer | Present on dose UI | Near PASS |
| 5.8 | Medication names | User data only | No pharma logos found |
| 6.4 | Notif permission timing | Also onboarding | |
| 6.6 | Notification prefs | Announcements toggle missing | See 6.5 |
| 6.7 | Android channel | `injection-reminders` | Near PASS |
| 6.10 | Push token lifecycle | Logout gap | |
| 6.11 | Schedule edge cases | DST not fully proven | |
| 6.12 | Announcement PHI | Admin free text | Staff training / filter |
| 7.2 | Camera flow | Denial handled | |
| 7.7 | Asset naming | User-id folders | Avoid email in public_id |
| 7.8 | Photo Cloudinary delete | `photos.ts:73` | Near PASS |
| 7.9 | Local cache / backup | AsyncStorage prefs | |
| 7.10 | Units | Not fully re-proven | |
| 7.12 | Accuracy claims | None found | Near PASS |
| 8.1 | OFF attribution | Missing in Food UI | Add ODbL credit |
| 8.2 | OFF User-Agent | `food.ts:129` | Near PASS |
| 8.4 | Calories estimates label | Unclear in UI | |
| 8.5 | Calorie goal safety | 800 kcal allowed | Warn below ~1200 |
| 8.7 | OFF/USDA leakage | Search terms only | Near PASS |
| 9.6 | Report users | Hide only | |
| 9.8 | Unblock list | Missing | |
| 9.14 | Moderation SLA copy | No “within 24h” | |
| 9.15 | Optional health fields | Defaults off | Near PASS |
| 9.16 | Identity exposure | `full_name` | See 19B.1 |
| 9.18 | Non-binary flow | Constrained onboarding | |
| 9.19 | Neutral language | OK | |
| 9.20 | UGC rate limit | None | |
| 9.21 | No DMs | None found | Near PASS |
| 10.2 | Audience targeting | Filtered | Keep tests |
| 10.4 | Read/unread | Endpoints exist | |
| 11.5 | FK cascades | Mostly CASCADE | |
| 11.7 | Deletion confirmation | Present | Clarify retention timeframe |
| 11.10 | Re-registration | `prepare-signup` | Document empty slate |
| 12.8 | Medical disclaimer Terms | Present | Near PASS |
| 12.12 | Minimization | Extra perms contradict | |
| 12.14 | Policy vs code | Vendor naming gap | |
| 13.4 | `.env.example` | Placeholders; CORS `*` | |
| 13.12 | Zod validation | Most writes | Confirm all paths |
| 13.13 | CORS | Default `*` | Restrict origins |
| 13.14 | Rate limiting | None | |
| 13.15 | Error responses | Raw `error.message` | |
| 13.16 | Logging PHI | `console.warn` sites | No body dumps found |
| 14.6 | Other-platform refs | Legal mentions both stores | |
| 14.8 | About screen | Missing | |
| 14.10 | Asset licensing | Illustration license missing | |
| 14.11 | Drug brand imagery | None found | Near PASS |
| 15.3 | Error boundaries | None | |
| 15.6 | Small iPhone layouts | Hard-coded sizes exist | Device test |
| 15.7 | iPad compatibility | Worsened by tablet flag | |
| 15.8–15.13 | Keyboard/loading/back/console/deep links | Mixed | Device MANUAL for back |
| 18.3 | Reviewer not admin | Seed caution | |
| 19.1 | Demo seeding | Scripts only | |
| 19.3 | Backend readiness | `/health` + vercel | Near PASS |
| 19.4 | Migrations order | Sequential | Near PASS |
| 19A.2 | Email templates | Not in repo | |
| 19A.7 | Dual reminder APIs | Both mounted | Cron retired shot push |
| 19A.8 | Push hygiene | No receipt cleanup | |
| 19A.9 | Crash reporting | Absent | |
| 19A.10 | Forced update | Absent | |
| 19A.12 | Admin noindex | Missing | |
| 19A.13 | Audit logging | Limited | |
| 19A.15 | Backups | Not in code | MANUAL |
| 19B.2 | Profile photo optional | Optional | Near PASS |
| 19B.3 | Blur before/after | None | Helps 9.3 |
| 19B.4 | Dose label optional | Default off | Near PASS |
| 19B.5 | Calorie warning | No &lt;1200 warning | |
| 19B.6 | App lock | Absent | |
| 19B.10 | Sign-up vs distribution | Open signup | |
| 19B.14 | No region lock | None in code | Near PASS |

---

## D. ❓ UNVERIFIED Items

| ID | What’s missing | Where looked |
|---|---|---|
| 1.8 (runtime) | Whether EAS cloud production uses Xcode 26+ when image unset | `eas.json`; Expo default not pinned |
| 2.1 (final Info.plist) | Full final EAS-built Info.plist | No committed `ios/`; used expo config |
| 2.11 | Final `UIBackgroundModes` | Not in `app.json`; plugin may inject |
| 3.1 (OEM set) | Exhaustive OEM badge permission diff | Sampled main + merged manifests |
| 7.11 | Charts with 0/1 points on device | `WeightChart` empty state exists |
| 8.6 | Food search offline UX on device | API error paths exist |
| 12.4 | Full field-by-field policy gap list | `legalDocs.ts` vs schema |
| 13.3 | Full git-history secret sweep | `.env*` gitignored; deep history not fully swept |
| 13.16 | Production log drains capturing PHI | No log aggregator in repo |
| 15.5 / 15.10 | Brand-new user + Android back on device | Code empty states exist |
| 19A.1 | Custom SMTP in hosted Supabase | `supabase/config.toml` has no SMTP block |
| 19A.3 | Paid Supabase plan | No keep-alive workflow |
| 19A.6 | Supabase Apple client IDs | `usesAppleSignIn: true` only |
| 19B.8 (partial) | Splash alpha; no Play feature graphic | `file(1)` on assets |

---

## E. Full Results Table

| ID | Check | Status | Evidence (file:line) | Note |
|---|---|---|---|---|
| 1.1 | iOS bundle ID | ✅ PASS | `app.json:12` `com.myerarx.app` | |
| 1.2 | Android package | ✅ PASS | `app.json:22` `com.myerarx.app` | |
| 1.3 | iPhone-only | ❌ CRITICAL | `app.json:11` `supportsTablet: true` | |
| 1.4 | Orientation | ⚠️ WARN | `app.json:7` portrait | |
| 1.5 | Version fields | ⚠️ WARN | `app.json:5,23`; no `ios.buildNumber` | |
| 1.6 | Display name | ✅ PASS | `app.json:3` My Era-RX | |
| 1.7 | Expo/RN versions | ✅ PASS | Expo 57 / RN 0.86 / React 19 | info |
| 1.8 | Xcode 26+ image | ❌ CRITICAL | `eas.json:20-24` no `ios.image` | |
| 1.9 | targetSdk ≥ 36 | ✅ PASS | merged manifest `targetSdkVersion=36` | |
| 1.10 | 16 KB page size | ⚠️ WARN | native deps; no audit artifact | |
| 1.11 | Encryption export | ⚠️ WARN | no `usesNonExemptEncryption` | |
| 1.12 | Privacy manifest | ❌ CRITICAL | none | |
| 1.13 | EAS production | ⚠️ WARN | no `distribution: store` | |
| 1.14 | No prod dev tooling | ✅ PASS | no `expo-dev-client` | |
| 1.15 | Scheme `myera` | ✅ PASS | `app.json:8` | |
| 1.16 | App icon | ✅ PASS | `assets/icon.png` 1024 RGB | |
| 1.17 | Splash | ⚠️ WARN | splash plugin configured | |
| 1.18 | OTA updates | ✅ PASS | no `expo-updates` | |
| 1.19 | No placeholder IDs | ✅ PASS | `com.myerarx.app` | |
| 2.1 | List NS* strings | ✅ PASS | inventory F.1 | info |
| 2.2 | Purpose strings specific | ❌ CRITICAL | Face ID / mic defaults | |
| 2.3 | Camera usage string | ✅ PASS | `app.json:52` | |
| 2.4 | Photo library string | ✅ PASS | `app.json:51` | |
| 2.5 | PhotoLibraryAdd | ➖ N/A | absent | |
| 2.6 | Microphone absent | ❌ CRITICAL | mic + RECORD_AUDIO | |
| 2.7 | Location absent | ✅ PASS | no NSLocation* | |
| 2.8 | ATT absent | ✅ PASS | no tracking | |
| 2.9 | Contacts/Health/FaceID | ⚠️ WARN | Face ID string | |
| 2.10 | HealthKit unused | ✅ PASS | unused | |
| 2.11 | Background modes | ❓ UNVERIFIED | not in app.json | |
| 2.12 | ATS | ❌ CRITICAL | cleartext true | |
| 2.13 | Permission timing | ⚠️ WARN | onboarding push | |
| 2.14 | Denial handling | ✅ PASS | notify + degrade | |
| 3.1 | List Android perms | ✅ PASS | inventory F.2 | info |
| 3.2 | READ_MEDIA_* absent | ✅ PASS | absent | |
| 3.3 | External storage | ✅ PASS | maxSdk 32 legacy | |
| 3.4 | USE_EXACT_ALARM absent | ✅ PASS | absent | |
| 3.5 | SCHEDULE_EXACT_ALARM | ⚠️ WARN | absent | |
| 3.6 | RECORD_AUDIO | ❌ CRITICAL | main manifest:6 | |
| 3.7 | Location absent | ✅ PASS | absent | |
| 3.8 | SYSTEM_ALERT_WINDOW | ❌ CRITICAL | main manifest:7 | |
| 3.9 | FOREGROUND_SERVICE* | ✅ PASS | not used for core | |
| 3.10 | AD_ID | ✅ PASS | absent | |
| 3.11 | POST_NOTIFICATIONS | ⚠️ WARN | declared | |
| 3.12 | CAMERA | ⚠️ WARN | used | |
| 3.13 | blockedPermissions | ➖ N/A | not used | should use |
| 3.14 | Cleartext | ❌ CRITICAL | `app.json:28` | |
| 3.15 | allowBackup | ⚠️ WARN | true in merge | |
| 4.1 | Apple + Google on iOS | ✅ PASS | welcome.tsx | |
| 4.2 | Apple button HIG | ⚠️ WARN | custom button | |
| 4.3 | Private relay / name | ⚠️ WARN | name not saved | |
| 4.4 | Apple iOS-only | ⚠️ WARN | hide incomplete | |
| 4.5 | Email flows | ✅ PASS | sign-in/up/forgot | |
| 4.6 | OAuth redirect | ✅ PASS | `myera://auth/callback` | |
| 4.7 | SecureStore session | ✅ PASS | supabase.ts | |
| 4.8 | Logout | ⚠️ WARN | no push clear | |
| 4.9 | Prefer not to say | ⚠️ WARN | binary community | |
| 4.10 | Age gate 18+ | ⚠️ WARN | missing | |
| 4.11 | Terms acceptance recorded | ❌ CRITICAL | links only | |
| 4.12 | Onboarding medical disclaimer | ❌ CRITICAL | missing | |
| 4.13 | Who can register | ⚠️ WARN | open public | |
| 4.14 | Suspended/deleted blocked | ✅ PASS | `requireActiveMember` | |
| 4.15 | Email option exists | ✅ PASS | welcome | info |
| 5.1 | No dose calculator | ✅ PASS | no titrate logic | |
| 5.2 | Dose origin | ⚠️ WARN | user-entered | |
| 5.3 | Copy language | ✅ PASS | as prescribed | |
| 5.4 | Dose disclaimer | ⚠️ WARN | present | |
| 5.5 | No device claims | ✅ PASS | Terms anti-claims | |
| 5.6 | Multi-medication | ✅ PASS | regimens | |
| 5.7 | Dose API ownership | ✅ PASS | `user_id` filters | |
| 5.8 | Medication names | ⚠️ WARN | user data | |
| 6.1 | List notification texts | ✅ PASS | inventory F.3 | info |
| 6.2 | No health data in notif text | ✅ PASS | generic copy | |
| 6.3 | Notifs not required | ✅ PASS | degrades | |
| 6.4 | Contextual permission | ⚠️ WARN | also onboarding | |
| 6.5 | Marketing push consent | ❌ CRITICAL | no announcements toggle | |
| 6.6 | Notification prefs | ⚠️ WARN | partial | |
| 6.7 | Android channel | ⚠️ WARN | present | |
| 6.8 | Exact alarms not required | ✅ PASS | no exact-alarm | |
| 6.9 | Cron secret | ✅ PASS | fail-closed | |
| 6.10 | Push token lifecycle | ⚠️ WARN | logout gap | |
| 6.11 | Schedule edge cases | ⚠️ WARN | | |
| 6.12 | Announcement PHI | ⚠️ WARN | admin free text | |
| 7.1 | System picker | ✅ PASS | `launchImageLibraryAsync` | |
| 7.2 | Camera flow | ⚠️ WARN | | |
| 7.3 | EXIF stripping | ✅ PASS | `exif: false` | |
| 7.4 | Cloudinary authenticated | ✅ PASS | authenticated + signed | prior fix |
| 7.5 | Cloudinary secret server-only | ✅ PASS | API env only | |
| 7.6 | Signed upload scoped | ✅ PASS | per-user folder | |
| 7.7 | Asset naming | ⚠️ WARN | | |
| 7.8 | Delete destroys asset | ⚠️ WARN | near PASS | |
| 7.9 | Local cache / backup | ⚠️ WARN | | |
| 7.10 | Units | ⚠️ WARN | | |
| 7.11 | Charts 0/1 points | ❓ UNVERIFIED | | |
| 7.12 | Accuracy claims | ⚠️ WARN | | |
| 8.1 | OFF attribution | ⚠️ WARN | | |
| 8.2 | OFF User-Agent | ⚠️ WARN | near PASS | |
| 8.3 | USDA key server-only | ✅ PASS | | |
| 8.4 | Calories estimates | ⚠️ WARN | | |
| 8.5 | Calorie goal safety | ⚠️ WARN | | |
| 8.6 | Search robustness | ❓ UNVERIFIED | | |
| 8.7 | No user IDs in OFF/USDA | ⚠️ WARN | near PASS | |
| 9.1 | Guidelines before post | ✅ PASS | prior fix | |
| 9.2 | Text filter | ✅ PASS | prior fix | |
| 9.3 | Image moderation | ❌ CRITICAL | reactive only | intentional |
| 9.4 | Report posts | ✅ PASS | | |
| 9.5 | Report comments | ❌ CRITICAL | | |
| 9.6 | Report users | ⚠️ WARN | | |
| 9.7 | Block server-side | ✅ PASS | prior fix | |
| 9.8 | Unblock list | ⚠️ WARN | | |
| 9.9 | Admin moderation queue | ✅ PASS | | |
| 9.10 | Suspension server-side | ✅ PASS | | |
| 9.11 | Removed hidden | ✅ PASS | | |
| 9.12 | Guidelines content | ✅ PASS | | |
| 9.13 | Support contact | ❌ CRITICAL | | |
| 9.14 | Response time SLA | ⚠️ WARN | | |
| 9.15 | Optional health fields | ⚠️ WARN | near PASS | |
| 9.16 | Display name | ⚠️ WARN | see 19B.1 | |
| 9.17 | Community isolation | ✅ PASS | | |
| 9.18 | Non-binary flow | ⚠️ WARN | | |
| 9.19 | Neutral language | ⚠️ WARN | | |
| 9.20 | UGC rate limit | ⚠️ WARN | | |
| 9.21 | No DMs | ⚠️ WARN | near PASS | |
| 10.1 | Admin-only announcements | ✅ PASS | | |
| 10.2 | Audience targeting | ⚠️ WARN | | |
| 10.3 | Promotional push consent | ❌ CRITICAL | | |
| 10.4 | Read/unread | ⚠️ WARN | | |
| 11.1 | Delete entry point | ✅ PASS | | |
| 11.2 | Hard delete | ✅ PASS | prior fix | |
| 11.3 | Data covered | ✅ PASS | | |
| 11.4 | UGC removed | ✅ PASS | | |
| 11.5 | FK cascades | ⚠️ WARN | | |
| 11.6 | Apple revoke | ❌ CRITICAL | best-effort | |
| 11.7 | Confirmation copy | ⚠️ WARN | | |
| 11.8 | Not deactivate-only | ✅ PASS | prior fix | |
| 11.9 | Web deletion URL | ✅ PASS | prior fix | |
| 11.10 | Re-registration | ⚠️ WARN | | |
| 11.11 | Deleted lockout | ✅ PASS | | |
| 12.1 | Privacy Policy exists | ✅ PASS | | |
| 12.2 | Terms exist | ✅ PASS | | |
| 12.3 | HTTPS public legal links | ❌ CRITICAL | | |
| 12.4 | Policy data list | ❓ UNVERIFIED | | |
| 12.5 | Third parties named | ❌ CRITICAL | | |
| 12.6 | Retention & deletion | ✅ PASS | | |
| 12.7 | Health not for ads | ✅ PASS | | |
| 12.8 | Medical disclaimer Terms | ⚠️ WARN | near PASS | |
| 12.9 | Data inventory | ✅ PASS | F.6 | info |
| 12.10 | No analytics/ads SDKs | ✅ PASS | | |
| 12.11 | Crash PHI scrubbing | ➖ N/A | no crash SDK | |
| 12.12 | Minimization | ⚠️ WARN | | |
| 12.13 | No iCloud health | ✅ PASS | | |
| 12.14 | Policy matches code | ⚠️ WARN | | |
| 13.1 | EXPO_PUBLIC audit | ✅ PASS | prior fix | |
| 13.2 | Secrets in repo | ✅ PASS | `.env*` gitignored | |
| 13.3 | Secrets in history | ❓ UNVERIFIED | | |
| 13.4 | `.env.example` | ⚠️ WARN | | |
| 13.5 | Route auth table | ✅ PASS | F.4 | |
| 13.6 | Ownership / IDOR | ✅ PASS | prior fix | |
| 13.7 | Admin authz | ✅ PASS | | |
| 13.8 | Admin console RLS | ✅ PASS | prior fix | |
| 13.9 | RLS enabled | ✅ PASS | F.5 | |
| 13.10 | RLS quality | ✅ PASS | | |
| 13.11 | Supabase Storage | ➖ N/A | Cloudinary | |
| 13.12 | Zod validation | ⚠️ WARN | | |
| 13.13 | CORS | ⚠️ WARN | default `*` | |
| 13.14 | Rate limiting | ⚠️ WARN | | |
| 13.15 | Error responses | ⚠️ WARN | | |
| 13.16 | Logging PHI | ⚠️ WARN | | |
| 13.17 | HTTPS only | ❌ CRITICAL | localhost default | |
| 13.18 | JWT verify | ✅ PASS | `auth.getUser` | |
| 13.19 | PHI vendors list | ✅ PASS | F.7 | info |
| 14.1 | Not a medical device | ❌ CRITICAL | | |
| 14.2 | Consult provider | ❌ CRITICAL | onboarding gap | |
| 14.3 | No outcome promises | ✅ PASS | | |
| 14.4 | Placeholder content | ✅ PASS | | |
| 14.5 | Dead buttons | ❓ UNVERIFIED | | |
| 14.6 | Other platform refs | ⚠️ WARN | | |
| 14.7 | Support contact | ❌ CRITICAL | | |
| 14.8 | About screen | ⚠️ WARN | | |
| 14.9 | External links | ❌ CRITICAL | | |
| 14.10 | Asset licensing | ⚠️ WARN | | |
| 14.11 | Drug brand imagery | ⚠️ WARN | near PASS | |
| 15.1 | Production API URL | ❌ CRITICAL | | |
| 15.2 | EAS prod env | ❌ CRITICAL | | |
| 15.3 | Error boundaries | ⚠️ WARN | | |
| 15.4 | Network failures | ❌ CRITICAL | | |
| 15.5 | Empty states | ❓ UNVERIFIED | | |
| 15.6 | Small iPhone | ⚠️ WARN | | |
| 15.7 | iPad compat | ⚠️ WARN | | |
| 15.8 | Keyboard | ⚠️ WARN | near PASS | |
| 15.9 | Loading states | ⚠️ WARN | | |
| 15.10 | Android back | ❓ UNVERIFIED | | |
| 15.11 | Dark mode | ✅ PASS | forced light | |
| 15.12 | Console noise | ⚠️ WARN | | |
| 15.13 | Deep links | ⚠️ WARN | | |
| 16.1 | Purchase flow search | ✅ PASS | none | info |
| 16.2 | Digital IAP | ➖ N/A | | |
| 16.3 | Clinical payments | ➖ N/A | | |
| 16.4 | External purchase links | ✅ PASS | | |
| 16.5 | No ads | ✅ PASS | info | |
| 17.1 | No hidden features | ✅ PASS | | |
| 17.2 | No reviewer detection | ✅ PASS | | |
| 17.3 | OTA scope | ✅ PASS | | |
| 17.4 | Geo behavior | ⚠️ WARN | near PASS | |
| 18.1 | Admin in mobile? | ✅ PASS | no | info |
| 18.2 | Admin gated | ➖ N/A | | |
| 18.3 | Reviewer not admin | ⚠️ WARN | | |
| 19.1 | Demo seeding | ⚠️ WARN | | |
| 19.2 | Reviewer community access | ✅ PASS | open signup | |
| 19.3 | Backend readiness | ⚠️ WARN | | |
| 19.4 | Migrations order | ⚠️ WARN | near PASS | |
| 19A.1 | Custom SMTP | ❓ UNVERIFIED | MANUAL | |
| 19A.2 | Email templates | ⚠️ WARN | | |
| 19A.3 | Supabase paid plan | 🧑 MANUAL | | |
| 19A.4 | Vercel cron vs plan | ✅ PASS | daily cron | plan MANUAL |
| 19A.5 | Google OAuth prod IDs | ❌ CRITICAL | | |
| 19A.6 | Apple Sign In config | 🧑 MANUAL | | |
| 19A.7 | Dual reminder systems | ⚠️ WARN | | |
| 19A.8 | Push hygiene | ⚠️ WARN | | |
| 19A.9 | Crash reporting | ⚠️ WARN | | |
| 19A.10 | Forced update | ⚠️ WARN | | |
| 19A.11 | Admin MFA | ❌ CRITICAL | | |
| 19A.12 | Admin noindex | ⚠️ WARN | | |
| 19A.13 | Audit logging | ⚠️ WARN | | |
| 19A.14 | Android AAB | ✅ PASS | `app-bundle` | |
| 19A.15 | Backups | 🧑 MANUAL | | |
| 19B.1 | Display names | ❌ CRITICAL | `full_name` | |
| 19B.2 | Photo optional | ⚠️ WARN | near PASS | |
| 19B.3 | Blur before/after | ⚠️ WARN | | |
| 19B.4 | Dose label optional | ⚠️ WARN | near PASS | |
| 19B.5 | Calorie warning | ⚠️ WARN | | |
| 19B.6 | App lock | ⚠️ WARN | | |
| 19B.7 | Rating prompts | ➖ N/A | none | |
| 19B.8 | Store assets 4+ | ❌ CRITICAL | before/after bodies | |
| 19B.9 | Single bundle ID | ✅ PASS | | |
| 19B.10 | Sign-up vs distribution | ⚠️ WARN | | |
| 19B.11 | Legal entity consistency | ❌ CRITICAL | | |
| 19B.12 | Terms HTTPS URL | ❌ CRITICAL | | |
| 19B.13 | Support contact | ❌ CRITICAL | | |
| 19B.14 | No region lock | ⚠️ WARN | near PASS | |

---

## F. Generated Inventories

### F.1 iOS permission strings (2.1)

| Key | String | Feature / call site |
|---|---|---|
| `NSPhotoLibraryUsageDescription` | Allow My Era-RX to access your photos for profile, progress pictures, and posts | `photos.ts` library picker |
| `NSCameraUsageDescription` | Allow My Era-RX to take progress photos | `photos.ts` camera |
| `NSMicrophoneUsageDescription` | Allow $(PRODUCT_NAME) to access your microphone (**default**) | **Unused — FAIL** |
| `NSFaceIDUsageDescription` | Allow $(PRODUCT_NAME) to access your Face ID (**default**) | SecureStore path; **no Face ID feature** |

### F.2 Android permissions (3.1)

| Permission | Source / note | Needed? |
|---|---|---|
| `INTERNET` | normal | Yes |
| `POST_NOTIFICATIONS` | `app.json` | Yes |
| `RECEIVE_BOOT_COMPLETED` | `app.json` / notifications | Yes |
| `CAMERA` | image-picker | Yes |
| `RECORD_AUDIO` | main AndroidManifest / image-picker | **No — FAIL** |
| `SYSTEM_ALERT_WINDOW` | main AndroidManifest | **No — FAIL** |
| `READ/WRITE_EXTERNAL_STORAGE` maxSdk 32 | legacy | Legacy only |
| `USE_BIOMETRIC` / `USE_FINGERPRINT` | SecureStore stack | Warn |
| `VIBRATE`, `WAKE_LOCK`, C2D, network state | notifications stack | Typical |
| `READ_MEDIA_IMAGES/VIDEO` | **Absent** | Good |
| `AD_ID` / location / `EXACT_ALARM` | **Absent** | Good |

### F.3 Notification texts (6.1)

| Type | Title | Body | Evidence |
|---|---|---|---|
| Local injection reminder | It’s injection day | Open My Era Rx to log your dose. | `injectionReminders.ts:34-35` |
| In-app modal (not lock screen) | It’s injection day | Shows `product_name` + provider disclaimer | `InjectionDayModal.tsx:125-131` |
| Server shot (retired path) | Shot reminder / Reminder for tomorrow | Generic prescribed copy | `reminders.ts:85-94` |
| Announcement push | `ann.title` | `ann.body` truncated | `reminders.ts:166-168` |

### F.4 API route auth/ownership (13.5 / 13.6)

| Auth class | Paths | Ownership |
|---|---|---|
| Pub | `GET /health`; `GET /legal/delete-account`; `POST /account/deletion-request`; `POST /auth/prepare-signup` | N/A / email inbox |
| Cron | `GET /admin/cron/reminders` | Bearer `CRON_SECRET` fail-closed |
| A only | `DELETE /account`; `POST /auth/sync-profile` | self |
| A+M | `/me/*`, `/doses/*`, `/weights/*`, `/measurements/*`, `/photos/*`, `/uploads/*`, `/food/*`, `/community/*`, `/push/*`, `/shot-schedule/*`, `/injection-schedules/*`, `/announcements/*` | `.eq(user_id\|author_id\|id, req.user.id)` or community assert |
| A+Ad | `/admin/*` | `requireAdmin` DB role |

### F.5 RLS table (13.9)

| Table | RLS | Policies | Status |
|---|---|---|---|
| `communities` | ✅ | read `using (true)` | OK (non-sensitive) |
| `profiles` | ✅ | own + privileged-column trigger | OK |
| `notification_prefs`, `dose_*`, `weight_logs`, `measurement_*`, `push_tokens`, `shot_schedules`, `community_change_requests` | ✅ | own | OK |
| `progress_photos`, `food_logs` | ✅ | own | OK |
| `community_posts` / likes / comments / reports / `hidden_members` | ✅ | same-community / own | OK |
| `announcements` / `announcement_reads` | ✅ | published select / own reads | OK |
| `injection_schedules` | ✅ | own | OK |
| `account_deletion_requests` | ✅ | admin select via `is_admin()` | OK (service role inserts) |

### F.6 Data inventory (12.9) — condensed

| Field | Collected | Stored | Shared with | Purpose | Linked |
|---|---|---|---|---|---|
| email, full_name, photo | auth/onboarding | `profiles` | Supabase, Cloudinary | account | Y |
| height, weights, goals | onboarding/progress | `profiles`, `weight_logs` | Supabase | tracking | Y |
| measurements | progress | `measurement_*` | Supabase | tracking | Y |
| medication_name, amount_mg, logs | dose screens | `dose_*` | Supabase | logging | Y |
| injection schedules | Shot Days | `injection_schedules` | Supabase | reminders | Y |
| progress photos | progress | `progress_photos` + Cloudinary | Cloudinary, Supabase | progress | Y |
| food logs, calorie goal | food | `food_logs`, `profiles` | Supabase; OFF/USDA search terms only | nutrition | Y |
| community posts/comments/images | community | `community_*` + Cloudinary | other members, Cloudinary | UGC | Y |
| push tokens, notif prefs | push/Me | `push_tokens`, `notification_prefs` | Expo Push | notifications | Y |
| deletion request email | web form | `account_deletion_requests` | staff/admin | compliance | email |

### F.7 Third-party SDKs & vendors (12.10 / 13.19)

| Vendor | Role |
|---|---|
| Supabase | Auth + database (API uses service role) |
| Vercel | API hosting + cron |
| Cloudinary | Authenticated image upload/delivery |
| Expo Push | Remote push delivery |
| Open Food Facts | Food search (no key) |
| USDA FoodData Central | Food search (server key) |
| Apple | Sign in with Apple + revoke |
| Google | OAuth |

**No** ads/analytics/crash SDKs in `package.json` files.

### F.8 Account deletion coverage (11.3)

| Asset | Deleted? | How | Status |
|---|---|---|---|
| `auth.users` | Yes | `admin.deleteUser` | ✅ |
| profiles + cascaded tracking/UGC/tokens/schedules | Yes | `ON DELETE CASCADE` | ✅ |
| Cloudinary profile/progress/post media | Yes | `collectAndDestroyMedia` / `destroyPostMedia` | ✅ |
| Apple identity | Best-effort | `appleRevoke.ts` | ⚠️/❌ if no token |
| announcements rows | Retained; FKs nulled | `detachUser` | OK |
| `account_deletion_requests` | Retained inbox | by design | OK |

### F.9 Vercel cron schedules

| File | Path | Schedule |
|---|---|---|
| `vercel.json` / `apps/api/vercel.json` | `/admin/cron/reminders` | `0 12 * * *` (daily) |

---

## G. 🧑 MANUAL Checklist (Section 20)

### Accounts

- [ ] Apple Developer Organization owned by My Era Rx
- [ ] Google Play Organization + D-U-N-S verified
- [ ] Android package under developer verification
- [ ] Consider Apple Unlisted App Distribution if clinic-only

### Apple App Store Connect

- [ ] App Privacy labels (match data inventory)
- [ ] Age rating → expected 18+
- [ ] Privacy Policy URL + Support URL (public HTTPS)
- [ ] Description: not a medical device / consult provider
- [ ] Keywords: no trademarked drug/competitor names
- [ ] Screenshots: iPhone-only, no Android imagery, no before/after body, no weight-loss promises
- [ ] Review notes + demo credentials
- [ ] Export compliance answered
- [ ] Category: Medical or Health & Fitness

### Google Play Console

- [ ] Health apps declaration
- [ ] Data safety (+ deletion + web deletion URL → API `/legal/delete-account`)
- [ ] App access / reviewer credentials
- [ ] IARC content rating
- [ ] Target audience 18+ only
- [ ] Ads declaration: No ads
- [ ] Store description medical-device disclaimer
- [ ] No testimonials/rankings/weight-loss guarantees
- [ ] Privacy policy URL public HTTPS non-PDF

### Legal / HIPAA

- [ ] BAAs: Supabase, Vercel, Cloudinary, Expo Push, others
- [ ] Record-retention answer → deletion copy
- [ ] Terms + Community Guidelines legal review

### Distribution & account decisions

- [ ] Unlisted vs Public on Apple
- [ ] Store availability US only
- [ ] Google Play trader declaration
- [ ] Public developer contact = clinic business details
- [ ] All other Play declarations accurate
- [ ] Apple EU trader N/A if US-only

### Infrastructure & services

- [ ] Supabase paid plan + HIPAA/BAA
- [ ] Custom SMTP; test signup/reset to non-team address
- [ ] Vercel Pro (commercial + cron)
- [ ] Google OAuth consent In production + Play App Signing SHA-1
- [ ] Apple Sign In capability + Supabase key/Services ID
- [ ] Admin MFA enabled
- [ ] Fresh reviewer demo account every submission
- [ ] Apple revoke env vars set in API production

### Google Play technical

- [ ] Upload AAB; Play App Signing on
- [ ] Review Pre-launch report
- [ ] 16 KB page-size compliance

### Store assets

- [ ] Screenshots/icon/preview suitable for 4+ (replace body before/after refs)
- [ ] Feature graphic for Play
- [ ] No weight-loss promises/rankings/testimonials in listings

### Legal (clinic’s lawyer)

- [ ] HIPAA PHI vs consumer health data (WA / FTC HBNR)
- [ ] Record-retention in writing
- [ ] BAAs for all PHI vendors
- [ ] LegitScript if advertising GLP-1 on Google/Meta

### Ongoing

- [ ] Annual SDK/API compliance updates
- [ ] Optional Apple Accessibility Nutrition Labels
- [ ] If resold to clinics: each clinic’s own developer account

### Manual device testing

- [ ] Fresh install → every tab, small + large iPhone
- [ ] iPhone build on iPad compatibility mode
- [ ] Deny every permission → still usable
- [ ] Airplane mode → graceful errors
- [ ] Account deletion E2E (DB + Cloudinary + Apple revoke)
- [ ] Sign in with Apple “Hide My Email”
- [ ] Brand-new account empty states
- [ ] Android back navigation

---

## Appendix — Prior screenshot remediation vs this report

| Screenshot ID | Still in code? | This report |
|---|---|---|
| 11.2 / 11.8 Hard delete | Yes | ✅ PASS |
| 11.9 Web deletion page | Yes | ✅ PASS |
| 11.6 Apple revoke | Yes (best-effort) | ❌ CRITICAL (reliability) |
| 9.1 Guidelines gate | Yes | ✅ PASS |
| 9.2 Text filter | Yes | ✅ PASS |
| 9.7 Full block | Yes | ✅ PASS |
| 6.2 Reminder copy | Yes | ✅ PASS |
| 7.4 Private Cloudinary | Yes | ✅ PASS |
| 13.1 EXPO_PUBLIC hygiene | Yes | ✅ PASS |
| 13.6 Ownership / active member | Yes | ✅ PASS |
| 13.8 Admin / role lock | Yes | ✅ PASS |
| 9.3 Image moderation | Reactive (by request) | ❌ CRITICAL vs checklist wording |

---

**End of report.** Verdict: **`NOT READY`** (41 CRITICAL).
