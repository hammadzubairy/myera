# My Era-RX — App Store & Google Play Readiness Audit

> **Audience:** an AI coding agent (Cursor) running against this repository.
> **Purpose:** VALIDATE the codebase against Apple App Store Review Guidelines, Google Play Developer Policies, and related security/privacy expectations for a US health app — **before** submission.
> **Scope:** iPhone + Android phones only. **No iPad build.**

---

## ⛔ RULES FOR THE AUDITOR — READ FIRST

1. **READ-ONLY AUDIT. DO NOT MODIFY ANY FILE.** Do not edit, create, delete, rename, format, or refactor code. Do not install packages. Do not run migrations. Do not commit.
2. Do **not** run commands that write files (e.g. `npx expo prebuild`, `npm install`, `eas build`, codegen, formatters). Allowed: reading files, searching (grep / ripgrep), and read-only commands such as `npx expo config --type public` or `npx expo config --type introspect`, `git log`, `git ls-files`.
3. **Evidence is mandatory.** Every PASS or FAIL must cite `path/to/file.ts:line` (or the command output). No evidence = mark **UNVERIFIED**, never PASS.
4. **Do not guess.** If something cannot be determined from the code (e.g. App Store Connect settings), mark **MANUAL**.
5. Check **every** item, in order. Do not skip sections. If an item does not apply, mark **N/A** with a one-line reason.
6. Search the **whole monorepo**: `apps/mobile`, `apps/api`, `apps/admin`, `packages/shared`, `supabase/migrations`, `docs/`, root config files, `.env*` files, and `eas.json` / `app.json` / `app.config.*`.
7. At the end, produce the report in the exact format in **Section 22**.
8. **Sections 19A and 19B are part of the audit scope.** Wherever this document says "sections 1–19", it means sections 1–19B.

### Status values

| Status | Meaning |
|---|---|
| ✅ **PASS** | Verified compliant, with evidence |
| ⚠️ **WARN** | Probably OK but needs a human decision or improvement; possible reviewer question |
| ❌ **CRITICAL** | Likely App Store / Play rejection, policy violation, or serious security/privacy exposure |
| ❓ **UNVERIFIED** | Should be checkable in code but evidence was not found |
| 🧑 **MANUAL** | Cannot be verified from code (store console, legal, business) |
| ➖ **N/A** | Does not apply (give reason) |

The **Severity if failing** column tells you what to report if the check fails.

---

## 1. Project & Build Configuration

Files: `apps/mobile/app.json` / `app.config.*`, `apps/mobile/eas.json`, `apps/mobile/package.json`, root `package.json`, any `ios/` or `android/` native folders if they exist.

| ID | Check | Pass criteria | Severity if failing | Ref |
|---|---|---|---|---|
| 1.1 | iOS bundle identifier | `ios.bundleIdentifier` = `com.myerarx.app` | CRITICAL | — |
| 1.2 | Android package name | `android.package` = `com.myerarx.app` | CRITICAL | — |
| 1.3 | **iPhone-only build** | `ios.supportsTablet` is `false` (or absent and defaults to false). If native `ios/` exists, `UIDeviceFamily` / `TARGETED_DEVICE_FAMILY` = `1` only | CRITICAL | Apple 2.4.1 |
| 1.4 | Orientation | `orientation: "portrait"` (or layouts verified for landscape) | WARN | — |
| 1.5 | Version fields | `version`, `ios.buildNumber`, `android.versionCode` are set and production-appropriate (not `0.0.0`/dev values) | WARN | — |
| 1.6 | App display name | `name` ≤ 30 characters, matches store name "My Era-RX", no "beta/test/dev" | WARN | Apple 2.3.7 |
| 1.7 | Expo SDK / RN versions | Record exact Expo SDK, React Native, React versions from package.json | (info) | — |
| 1.8 | iOS SDK requirement | EAS build image / Xcode used is Xcode 26+ (iOS 26 SDK). Check `eas.json` `build.production.ios.image` (or default for SDK) | CRITICAL | Apple SDK minimum (since Apr 28 2026) |
| 1.9 | Android target SDK | `targetSdkVersion` ≥ **36** (check `expo-build-properties` plugin or native gradle) | CRITICAL | Google target API policy |
| 1.10 | Android 16 KB page size | List every dependency with native code (`.so` libs). Flag any third-party native lib not known to be 16 KB-aligned | WARN | Google 16 KB requirement |
| 1.11 | Encryption export flag | `ios.config.usesNonExemptEncryption: false` (or `ITSAppUsesNonExemptEncryption` in infoPlist) | WARN | Apple export compliance |
| 1.12 | Privacy manifest | `ios.privacyManifests` defined in app config (or `PrivacyInfo.xcprivacy` exists) declaring required-reason APIs (UserDefaults, FileTimestamp, SystemBootTime, DiskSpace as applicable) and collected data types | CRITICAL | Apple privacy manifest requirement |
| 1.13 | Production EAS profile | `eas.json` has a `production` profile with `distribution: store`, no `developmentClient: true` | CRITICAL | Apple 2.1 |
| 1.14 | No dev tooling in prod | `expo-dev-client`, dev menus, debug overlays, Storybook, mock servers not active in production builds | CRITICAL | Apple 2.1 |
| 1.15 | Deep link scheme | `scheme: "myera"` set; no conflicts; OAuth redirect `myera://` configured | WARN | — |
| 1.16 | App icon | iOS 1024×1024 icon exists, **no transparency/alpha**; Android adaptive icon (foreground + background) exists | CRITICAL | Apple 2.3 / Play listing |
| 1.17 | Splash screen | Configured; not a placeholder Expo default | WARN | Apple 2.1 |
| 1.18 | OTA updates config | If `expo-updates` used: record `runtimeVersion`, channel; note whether OTA could ship features (see Section 17) | WARN | Apple 2.5.2 |
| 1.19 | No placeholder/test identifiers | No `com.example`, `host.exp`, test Apple Team IDs, or Expo Go-only config in production | CRITICAL | Apple 2.1 |

---

## 2. Permissions — iOS (Info.plist / app config)

Run `npx expo config --type introspect` (read-only) and inspect `ios.infoPlist`, plus every config plugin that injects permission strings (`expo-image-picker`, `expo-camera`, `expo-media-library`, `expo-notifications`, `expo-local-authentication`, `expo-secure-store`, etc.).

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 2.1 | List ALL `NS*UsageDescription` keys | Produce full table: key → string → feature that uses it → file:line where the API is called | (info) | Apple 5.1.1 |
| 2.2 | Purpose strings are specific | Each string explains the **specific** purpose (e.g. "Take progress photos to track your body changes"). **FAIL** if any string is a generic default like "Allow $(PRODUCT_NAME) to access your camera/photos" | CRITICAL | Apple 5.1.1(ii) |
| 2.3 | `NSCameraUsageDescription` | Present only if camera is used; specific text | CRITICAL | Apple 5.1.1 |
| 2.4 | `NSPhotoLibraryUsageDescription` | Present only if library is accessed; specific text | CRITICAL | Apple 5.1.1 |
| 2.5 | `NSPhotoLibraryAddUsageDescription` | Present only if app **saves** to camera roll; otherwise absent | WARN | Apple 5.1.1 |
| 2.6 | **Microphone** | `NSMicrophoneUsageDescription` must be ABSENT unless the app records audio/video. `expo-image-picker` adds it by default — check plugin option `microphonePermission: false` | CRITICAL | Apple 5.1.1(iii) |
| 2.7 | Location | No location keys (`NSLocation*`) unless a real feature uses location | CRITICAL | Apple 5.1.1(iii) |
| 2.8 | Tracking (ATT) | `NSUserTrackingUsageDescription` ABSENT, and no ATT / IDFA usage (app should not track) | CRITICAL | Apple 5.1.2, 5.1.3 |
| 2.9 | Contacts / Calendar / Health / Motion / Bluetooth / Face ID | Absent unless used. If Face ID used (e.g. SecureStore `requireAuthentication`), `NSFaceIDUsageDescription` present and specific | WARN | Apple 5.1.1 |
| 2.10 | HealthKit | Confirm HealthKit is NOT used. If used → many additional rules apply; flag | WARN | Apple 5.1.3 |
| 2.11 | Background modes | `UIBackgroundModes` contains only what is used (e.g. `remote-notification`). No `location`, `audio`, `voip`, `fetch` without justification | CRITICAL | Apple 2.5.4 |
| 2.12 | ATS | No `NSAllowsArbitraryLoads: true`; no insecure HTTP exceptions | CRITICAL | Apple 1.6 |
| 2.13 | Permission timing | Permissions are requested **in context** (when user taps the feature), NOT at app launch. Cite the call sites | WARN | Apple 5.1.1(iv) |
| 2.14 | Denial handling | If camera / photos / notifications denied, app still works; feature shows a helpful message and no crash/blocking loop | CRITICAL | Apple 5.1.1(iv), 5.1.2(i) |

---

## 3. Permissions — Android (merged manifest)

Inspect `npx expo config --type introspect` output (`android.permissions`, `blockedPermissions`) and any existing `android/app/src/main/AndroidManifest.xml`. Also check `node_modules/<lib>/android/src/main/AndroidManifest.xml` for libraries that inject permissions.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 3.1 | List ALL permissions in final manifest | Full table: permission → which library adds it → feature that needs it | (info) | Google Permissions policy |
| 3.2 | `READ_MEDIA_IMAGES` / `READ_MEDIA_VIDEO` | **Must be ABSENT.** App must use system Photo Picker (`launchImageLibraryAsync`). If present (e.g. injected by `expo-media-library` or `expo-image-picker`), FAIL and name the source | CRITICAL | Google Photo & Video Permissions policy |
| 3.3 | `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE` / `MANAGE_EXTERNAL_STORAGE` | Absent (or `maxSdkVersion` limited to legacy) | CRITICAL | Google All Files Access / Permissions |
| 3.4 | `USE_EXACT_ALARM` | **Must be ABSENT** (app is not an alarm clock/calendar app) | CRITICAL | Google Exact Alarm policy |
| 3.5 | `SCHEDULE_EXACT_ALARM` | Absent, unless injection reminders truly need exact-minute delivery AND the app handles the permission being denied | WARN | Google Exact Alarm policy |
| 3.6 | `RECORD_AUDIO` | Absent unless audio/video recording exists | CRITICAL | Google Permissions |
| 3.7 | Location permissions | Absent | CRITICAL | Google Location policy |
| 3.8 | `READ_CONTACTS`, `QUERY_ALL_PACKAGES`, `REQUEST_INSTALL_PACKAGES`, `SYSTEM_ALERT_WINDOW`, SMS/Call Log | All absent | CRITICAL | Google restricted permissions |
| 3.9 | `FOREGROUND_SERVICE*` | Absent unless a declared foreground service type is genuinely used | CRITICAL | Google Foreground Service policy |
| 3.10 | `com.google.android.gms.permission.AD_ID` | Absent (no ads/tracking). If present, identify the library; Play "Advertising ID" declaration must match | WARN | Google Ads ID policy |
| 3.11 | `POST_NOTIFICATIONS` | Present (Android 13+) and requested at runtime in context | WARN | Android 13 |
| 3.12 | `CAMERA` | Present only if in-app camera capture exists | WARN | Google Permissions |
| 3.13 | `blockedPermissions` | Report whether `android.blockedPermissions` is used to strip unwanted library permissions | (info) | — |
| 3.14 | Cleartext traffic | `usesCleartextTraffic` false / no network security config allowing HTTP | CRITICAL | Google Security |
| 3.15 | `android:allowBackup` | Report value. If `true`, health data may be included in Google backups — WARN | WARN | Data security |

---

## 4. Authentication & Onboarding

Files: `apps/mobile/app/(auth)/*`, onboarding screens, Supabase auth client, `apps/api` `/me` routes.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 4.1 | Sign in with Apple present on iOS | Whenever Google sign-in is shown on iOS, Sign in with Apple is also shown | CRITICAL | Apple 4.8 |
| 4.2 | Apple button styling | Uses official `AppleAuthenticationButton` (expo-apple-authentication) or HIG-compliant button; equal prominence to Google | WARN | Apple 4.8 / HIG |
| 4.3 | Apple private relay email | Code handles `@privaterelay.appleid.com` emails and the fact that Apple sends name **only on first sign-in** (name saved then) | WARN | Apple 4.8 |
| 4.4 | Sign in with Apple only on iOS | Apple button hidden on Android (or uses web flow correctly) | WARN | — |
| 4.5 | Email/password flows | Sign-up, sign-in, password reset, email verification all wired to real endpoints (no TODO/stub) | CRITICAL | Apple 2.1 |
| 4.6 | OAuth redirect | `myera://` redirect handled; no localhost redirects in production config | CRITICAL | Apple 2.1 |
| 4.7 | Session storage | Auth tokens stored in `expo-secure-store` (Keychain/Keystore), NOT AsyncStorage | CRITICAL | Apple 1.6 |
| 4.8 | Logout | Logout exists, clears tokens, local cached health data, and push token association | WARN | Apple 1.6 |
| 4.9 | Required personal info | Only fields relevant to core function are required. Gender has a "Prefer not to say" / non-binary path that still allows community choice | WARN | Apple 5.1.1(v) |
| 4.10 | Age gate | Sign-up confirms user is 18+ (adult GLP-1 patients; body photos) | WARN | Apple age rating / Google Target Audience |
| 4.11 | Terms & Privacy acceptance | Sign-up shows links to Terms and Privacy Policy and records acceptance | CRITICAL | Apple 5.1.1(i), Google User Data |
| 4.12 | Medical disclaimer in onboarding | Onboarding shows "not medical advice / consult your healthcare provider" text | CRITICAL | Apple 1.4.1, Google Health |
| 4.13 | Who can register | Report: open public sign-up OR clinic-invite only? Can a non-clinic stranger create an account and see the community? | WARN | Apple 5.1.1, privacy |
| 4.14 | Suspended/deleted users | Suspended or soft-deleted accounts cannot log in / use API (enforced server-side in `requireAuth` or middleware) | CRITICAL | Apple 1.2, 5.1.1(v) |
| 4.15 | No forced social login | Email option exists; app is not social-login-only | (info) | Apple 5.1.1(v) |

---

## 5. Today Hub, Dosing & Medication Regimens

Files: Today tab, `/doses`, `/injection-schedules`, `/shot-schedule`, `packages/shared` helpers.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 5.1 | **No dose calculation / recommendation** | Search mobile, API, shared for logic that computes, suggests, or titrates doses (keywords: `recommend`, `suggest`, `titrat`, `nextDose`, `increase`, `escalat`, `should take`, `mg` arithmetic, dose schedules generated by the app). App may only LOG what user/clinic entered. Any calculator → FAIL | CRITICAL | Apple 1.4.2, Google Health |
| 5.2 | Dose values origin | Dose amounts come from user entry or clinic-set regimen, not app-generated defaults that imply medical guidance | WARN | Apple 1.4.1 |
| 5.3 | Copy language | UI copy says "as prescribed by your provider" style; no instructions like "take X", "increase your dose" | CRITICAL | Apple 1.4.1, Google Health Misinformation |
| 5.4 | Disclaimer on dosing screens | A visible reminder to consult a healthcare provider exists on/near dose screens | WARN | Apple 1.4.1 |
| 5.5 | Medical-device claims | No copy claiming diagnosis, treatment, monitoring "for safety", side-effect detection, etc. | CRITICAL | Google Health, Apple 1.4.1 |
| 5.6 | Multi-medication logic | Start/change/stop regimen works; no crash with 0, 1, or many medications; empty state for brand-new user | CRITICAL | Apple 2.1 |
| 5.7 | Data ownership | Every dose/regimen API query filters by authenticated user id (see Section 13) | CRITICAL | Apple 1.6 |
| 5.8 | Medication names | Drug brand names displayed only as user/clinic data; no manufacturer logos or trademarked imagery bundled in assets | WARN | Apple 5.2, Google IP |

---

## 6. Notifications (Local Reminders + Expo Push)

Files: all `scheduleNotificationAsync` calls, notification handlers, `/push`, `/admin` cron, Vercel cron config, announcement push code.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 6.1 | **List every notification title/body** | Table of every local + remote notification text with file:line | (info) | — |
| 6.2 | **No health data in notification text** | Titles/bodies must NOT contain medication names, doses (mg), weight, measurements, or condition. Generic only ("You have a scheduled reminder") | CRITICAL | Apple 4.5.4, HIPAA |
| 6.3 | Notifications not required | App fully usable if notification permission denied; no gate/blocking screen | CRITICAL | Apple 4.5.4, 5.1.2(i) |
| 6.4 | Contextual permission request | Notification permission requested when user sets up reminders, not on first launch | WARN | Apple 5.1.1(iv) |
| 6.5 | Marketing vs. service pushes | Announcement pushes: if any can be promotional, there is a separate explicit opt-in toggle with consent text and in-app opt-out | CRITICAL | Apple 4.5.4 |
| 6.6 | Notification preferences | Me → Notifications lets user turn categories on/off; server respects prefs before sending | WARN | Apple 4.5.4 |
| 6.7 | Android channel | Notification channel(s) created with sensible names/importance | WARN | Android |
| 6.8 | Exact alarms | Reminders do not depend on exact-alarm permission (see 3.4/3.5) | CRITICAL | Google |
| 6.9 | Cron endpoint protection | Vercel cron / reminder endpoints require a secret (e.g. `CRON_SECRET` header check) and cannot be triggered publicly | CRITICAL | Security |
| 6.10 | Push token lifecycle | Push tokens are tied to user, replaced on refresh, deleted on logout and account deletion | WARN | Apple 1.6 |
| 6.11 | Snooze / schedule edge cases | Timezone handling, DST, deleted schedules cancel their local notifications | WARN | Apple 2.1 |
| 6.12 | Announcement content | Announcements cannot contain patient-specific PHI (they are broadcast) | WARN | HIPAA |

---

## 7. Progress: Weight, Measurements, Photos

Files: Progress tab, `/weights`, `/measurements`, `/photos`, `/uploads`, Cloudinary signing code, image picker usage.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 7.1 | Picker type | Photos chosen via system picker (`ImagePicker.launchImageLibraryAsync`) — NOT `expo-media-library` full-library access | CRITICAL | Apple 5.1.1(iii), Google Photo policy |
| 7.2 | Camera capture | If in-app camera used, permission flow per 2.3 / 3.12 | WARN | — |
| 7.3 | **EXIF / GPS stripping** | Uploaded photos have EXIF/GPS metadata removed (picker `exif: false` and/or Cloudinary transformation / server strip). Especially for community posts | CRITICAL | Privacy, Apple 5.1.1 |
| 7.4 | **Cloudinary delivery type** | Progress photos are NOT publicly accessible by URL. Check upload `type` (`authenticated`/`private`) and signed delivery URLs. Public `res.cloudinary.com/.../upload/...` URLs for private progress photos → FAIL | CRITICAL | Apple 1.6, HIPAA |
| 7.5 | Cloudinary secret | `CLOUDINARY_API_SECRET` used only in `apps/api`; never in mobile bundle or `EXPO_PUBLIC_*` | CRITICAL | Apple 1.6 |
| 7.6 | Signed upload scope | Signature endpoint requires auth and constrains folder/public_id to the user (user can't overwrite others' images) | CRITICAL | Security |
| 7.7 | Asset naming | Cloudinary folders/public IDs do not include names, emails, or identifiable info | WARN | Privacy |
| 7.8 | Photo deletion | Deleting a photo deletes the Cloudinary asset too (not just DB row) | WARN | Apple 5.1.1(v) |
| 7.9 | Local caching | Where are photos/health data cached on device? Report paths. iOS: flag if stored in Documents/AsyncStorage without excluding from iCloud backup | WARN | Apple 5.1.3(ii) |
| 7.10 | Units | `lb_in` / `kg_cm` conversion correct; storage stays lb/in; no rounding bugs on display/round-trip | WARN | Apple 2.1 |
| 7.11 | Charts | 1M / 2M / All charts handle 0 and 1 data points without crash | CRITICAL | Apple 2.1 |
| 7.12 | Accuracy claims | No claims of medical-grade measurement or body-fat/health predictions without methodology | WARN | Apple 1.4.1 |

---

## 8. Food Diary & Food Search

Files: Food tab, `/food`, Open Food Facts + USDA integrations.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 8.1 | Open Food Facts attribution | Visible attribution in app (e.g. search results or About screen): data from Open Food Facts (ODbL) | WARN | Apple 5.2, Google IP, ODbL licence |
| 8.2 | OFF API etiquette | Requests send a custom `User-Agent` identifying the app (OFF API requirement) | WARN | OFF terms |
| 8.3 | USDA API key location | `USDA` key only in API server, not in mobile bundle | CRITICAL | Apple 1.6 |
| 8.4 | Calories labelled as estimates | UI indicates nutrition values are estimates / user-verified | WARN | Apple 1.4.1 |
| 8.5 | Calorie goal logic | Report how calorie goal is set (user-entered vs. calculated). If calculated (TDEE etc.), check disclaimer and that no medically unsafe minimum is suggested; flag goals allowed below ~1200 kcal without any warning | WARN | Apple 1.4.1, Google Health |
| 8.6 | Search robustness | Food search handles offline, empty results, API errors without crash | CRITICAL | Apple 2.1 |
| 8.7 | Third-party data leakage | Queries to OFF/USDA contain only search terms, no user identifiers | WARN | Apple 5.1.2 |

---

## 9. Community (User-Generated Content) — HIGH RISK

Files: Community tab, `/community` routes, related migrations (posts, likes, comments, reports, hidden members), admin console moderation.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 9.1 | **Terms acceptance before posting** | User must accept Terms / Community Guidelines (that define & prohibit objectionable content) before first post/comment; acceptance stored (timestamp + version) | CRITICAL | Google UGC, Apple 1.2 |
| 9.2 | **Text content filter** | Server-side filter blocks/flags profanity, slurs, harassment in posts AND comments before publishing | CRITICAL | Apple 1.2 |
| 9.3 | **Image moderation** | Before/after & post photos are pre-moderated (pending until admin approves) OR blurred/hidden by default OR auto-scanned. None of these → FAIL | CRITICAL | Apple 1.1.4/1.2, Google UGC & Sexual Content |
| 9.4 | Report — posts | Report button on every post | CRITICAL | Apple 1.2, Google UGC |
| 9.5 | Report — comments | Report button on every comment | CRITICAL | Apple 1.2, Google UGC |
| 9.6 | Report — users | Ability to report a member/profile | WARN | Google UGC |
| 9.7 | **Block = real block** | "Hide member" removes ALL of that member's posts, comments (and likes visibility) for the blocker, enforced **server-side in the feed query**, persists across sessions/devices | CRITICAL | Apple 1.2, Google UGC |
| 9.8 | Unblock / manage blocked list | User can view and undo blocks | WARN | UX |
| 9.9 | Admin moderation queue | Reports appear in admin console; admin can remove post/comment and suspend user; actions logged | CRITICAL | Apple 1.2 |
| 9.10 | Suspension enforced server-side | Suspended users cannot post/comment/like via API (not just hidden in UI) | CRITICAL | Apple 1.2 |
| 9.11 | Removed content really hidden | Removed/hidden posts excluded from all feed/detail endpoints | CRITICAL | Apple 1.2 |
| 9.12 | Community guidelines screen | Accessible in app; prohibits: medical/dosing advice to others, selling/sourcing medication, nudity/sexual content, harassment, body-shaming, spam | CRITICAL | Google Prescription Drugs / Health Misinformation, Apple 1.2 |
| 9.13 | Published contact info | In-app support/contact email or link visible (e.g. Me → Help) | CRITICAL | Apple 1.2, 1.5 |
| 9.14 | Moderation response time | Terms/guidelines state how fast reports are handled (e.g. within 24h) | WARN | Apple 1.2 |
| 9.15 | Optional health fields | Weight change, before/after photos, dose label on posts are OPTIONAL and default OFF | WARN | Privacy |
| 9.16 | Identity exposure | Posts show display name (user-chosen), not email or full legal name by default | WARN | Privacy |
| 9.17 | Community isolation | Gender community membership enforced server-side: users cannot read the other community's posts by calling the API directly | CRITICAL | Security / product |
| 9.18 | Non-binary / Other flow | Can pick a community; change-request flow works | WARN | Apple 1.1.1 |
| 9.19 | Neutral language | No discriminatory wording in community UI copy | WARN | Apple 1.1.1 |
| 9.20 | Rate limiting | Posting/commenting/reporting rate-limited to prevent spam | WARN | Google UGC |
| 9.21 | No DMs / 1:1 chat | Confirm no direct messaging exists (if it does → block & report required there too) | WARN | Google UGC |

---

## 10. Clinic Announcements

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 10.1 | Admin-only creation | Only `role = admin` can create/pin/publish/push announcements — enforced server-side | CRITICAL | Security |
| 10.2 | Audience targeting | Audience filter can't leak announcements to wrong users | WARN | Privacy |
| 10.3 | Promotional content | If announcements can be promotional, tied to marketing opt-in (see 6.5) | CRITICAL | Apple 4.5.4 |
| 10.4 | Read/unread | Mark-read works; unread counts correct | WARN | Apple 2.1 |

---

## 11. Account Deletion — KNOWN RISK ("soft delete")

Files: `/account` route, any deletion job/cron, migrations (cascade rules), Me screen.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 11.1 | In-app entry point | "Delete account" reachable from Me / Settings in ≤ 3 taps, clearly labeled | CRITICAL | Apple 5.1.1(v), Google Account Deletion |
| 11.2 | **What deletion actually does** | Describe exactly. Soft-delete flag ONLY (no purge) → **CRITICAL FAIL**. PASS requires full deletion of the account and personal data (immediately or via a documented scheduled purge job) | CRITICAL | Apple 5.1.1(v) |
| 11.3 | Data covered | Deletion/purge removes: profile, auth user (`supabase.auth.admin.deleteUser`), doses, regimens, schedules, weights, measurements, photos (DB **and** Cloudinary), food logs, calorie goal, community posts, comments, likes, push tokens, notification prefs. List any table NOT covered | CRITICAL | Apple 5.1.1(v), Google |
| 11.4 | UGC removed | User's posts/comments/images disappear from community after deletion | CRITICAL | Apple account deletion guidance |
| 11.5 | FK / cascade check | Migrations: foreign keys to profiles use `ON DELETE CASCADE` (or purge handles each table). Report tables that would orphan data | WARN | — |
| 11.6 | Sign in with Apple revocation | On deletion for Apple-auth users, server calls Apple REST `auth/revoke` | CRITICAL | Apple 4.8 / account deletion |
| 11.7 | Confirmation & timing | UI confirms the deletion, states timeframe, and states what (if anything) is retained for legal reasons | WARN | Apple account deletion |
| 11.8 | Not deactivate-only | There is no flow that only offers "deactivate" without real deletion | CRITICAL | Apple |
| 11.9 | **Web deletion URL** | A public web page/route exists where users can request account + data deletion without the app (required for Google Data safety). Search repo (`apps/admin`, `apps/api`, docs, website) | CRITICAL | Google Account Deletion |
| 11.10 | Re-registration | Behavior when a deleted user signs up again is defined (no resurrected data) | WARN | — |
| 11.11 | Deleted user lockout | Tokens of deleted users are rejected by API immediately | CRITICAL | Security |

---

## 12. Privacy, Legal Documents & Data Inventory

Files: `docs/legal/*`, in-app links, `package.json` dependencies.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 12.1 | Privacy Policy exists | File in `docs/legal/`; record its hosted URL if referenced in code | CRITICAL | Apple 5.1.1(i), Google |
| 12.2 | Terms of Use exist | File exists; includes UGC rules & prohibited content | CRITICAL | Google UGC |
| 12.3 | In-app links | Privacy Policy + Terms linked inside app (Me/Settings and sign-up). URL is HTTPS, public, **not a PDF** | CRITICAL | Apple 5.1.1(i), Google Health/User Data |
| 12.4 | Policy content — data list | Policy lists every data type the app collects (compare against 12.9 inventory). Report gaps | CRITICAL | Apple 5.1.1(i) |
| 12.5 | Policy content — third parties | Names/describes Supabase, Vercel, Cloudinary, Expo (push), Apple, Google, Open Food Facts, USDA. Report missing vendors | CRITICAL | Apple 5.1.1(i) |
| 12.6 | Policy content — retention & deletion | Explains retention and how to delete account/data | CRITICAL | Apple 5.1.1(i) |
| 12.7 | Policy content — health data use | States health data is not used for advertising/marketing or sold | CRITICAL | Apple 5.1.3(i), Google Health |
| 12.8 | Medical disclaimer in Terms | "Not medical advice / not a medical device" in Terms | WARN | Apple 1.4.1 |
| 12.9 | **Data inventory (produce table)** | For EVERY data field collected (profile, health, photos, food, community, device tokens, usage), list: field, where collected (file), where stored (table), shared with (vendor), purpose, linked to identity (Y/N). This feeds Apple Privacy Labels + Google Data safety | (info) | Apple 2.3, Google Data safety |
| 12.10 | **Analytics / ads / tracking SDKs** | Search package.json files for: firebase/analytics, segment, mixpanel, amplitude, appsflyer, adjust, branch, facebook sdk, google-mobile-ads, posthog, sentry, bugsnag, datadog, logrocket. List each found + what data it receives. Any ad/tracking SDK receiving health data → FAIL | CRITICAL | Apple 5.1.2, 5.1.3, Google Health |
| 12.11 | Crash reporting PHI | If Sentry/Bugsnag etc. used: PHI scrubbing configured (no request bodies, no health values in breadcrumbs) | CRITICAL | HIPAA, Apple 5.1.3 |
| 12.12 | Data minimization | No collection of data not used by a feature (e.g. unused device info, contacts, location) | WARN | Apple 5.1.1(iii) |
| 12.13 | No iCloud for health data | No CloudKit / iCloud key-value storage of health data | CRITICAL | Apple 5.1.3(ii) |
| 12.14 | Consistency | Policy statements match actual code behavior (e.g. policy says "we never share photos" but Cloudinary public URLs exist → FAIL) | CRITICAL | Apple 5.1.1, Google Deceptive Behavior |

---

## 13. Backend & API Security (Apple 1.6 Data Security + HIPAA hygiene)

Files: `apps/api/**`, `requireAuth`, all route files, Supabase service-role client, `supabase/migrations/*`, `apps/admin/**`.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 13.1 | **`EXPO_PUBLIC_*` audit** | List every `EXPO_PUBLIC_*` variable. Only public values allowed (Supabase URL, anon key, API base URL). Any service-role key, Cloudinary secret, USDA key, JWT secret → FAIL | CRITICAL | Apple 1.6 |
| 13.2 | Secrets in repo | No real secrets in committed files (`.env`, `.env.*` other than `.env.example`, config files). Check `git ls-files` and grep for `service_role`, `sk_`, `secret`, `api_key`, JWTs (`eyJ`) | CRITICAL | Security |
| 13.3 | Secrets in git history | `git log -p` grep for leaked keys (report only; do not rewrite history) | CRITICAL | Security |
| 13.4 | `.env.example` | Contains placeholders only | WARN | — |
| 13.5 | **Route auth table** | List EVERY route (method + path) and whether `requireAuth` is applied. Only `/health` and secret-protected cron may be unauthenticated | CRITICAL | Apple 1.6 |
| 13.6 | **Ownership checks (IDOR)** | Because API uses service role (bypasses RLS), every query on user data must filter by the authenticated user id. Check each `/:id` route (photos, doses, weights, measurements, food logs, schedules, posts edit/delete, comments delete). Any route that fetches/updates/deletes by id without ownership check → FAIL | CRITICAL | Apple 1.6, HIPAA |
| 13.7 | Admin authorization | All `/admin/*` routes verify `role = admin` server-side from DB (not from client-supplied data) | CRITICAL | Security |
| 13.8 | Admin console access | `apps/admin` uses Supabase anon key: verify RLS policies restrict admin-only tables/actions via a server-side role check (e.g. `is_admin()` function). UI-only hiding → FAIL | CRITICAL | Security |
| 13.9 | RLS enabled | Every table in migrations has `ENABLE ROW LEVEL SECURITY` and policies. List any table without RLS | CRITICAL | Security |
| 13.10 | RLS policy quality | Policies use `auth.uid()` ownership; no `using (true)` on sensitive tables | CRITICAL | Security |
| 13.11 | Storage buckets | If Supabase Storage used, buckets are private with policies | CRITICAL | Security |
| 13.12 | Input validation | Request bodies validated with Zod on all write routes | WARN | Security |
| 13.13 | CORS | Not `*` for credentialed routes; allowed origins = admin console + needed hosts | WARN | Security |
| 13.14 | Rate limiting | Exists on auth-adjacent, posting, upload-signing, and report endpoints | WARN | Security |
| 13.15 | Error responses | No stack traces / SQL errors returned to client in production | WARN | Security |
| 13.16 | **Logging PHI** | No `console.log` of request bodies, health values, tokens, or emails in API or mobile production code. List occurrences | CRITICAL | HIPAA |
| 13.17 | HTTPS only | All API/base URLs are `https://` | CRITICAL | Apple 1.6 |
| 13.18 | JWT verification | `requireAuth` verifies Supabase JWT signature/expiry (not just decodes) | CRITICAL | Security |
| 13.19 | Third-party vendors touching PHI | List every external service receiving health data (Supabase, Vercel, Cloudinary, Expo Push, any others) — for the BAA review (MANUAL follow-up) | (info) | HIPAA |

---

## 14. In-App Content, Copy & Disclaimers

Search all user-facing strings (screens, `packages/shared`, constants, i18n files).

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 14.1 | "Not a medical device" disclaimer | Text equivalent to "not a medical device and does not diagnose, treat, cure, or prevent any medical condition" exists in app (About/onboarding) | CRITICAL | Google Health |
| 14.2 | "Consult your healthcare provider" | Reminder present (onboarding + dosing + community guidelines) | CRITICAL | Apple 1.4.1, Google Health |
| 14.3 | No outcome promises | No "lose X lbs", "guaranteed", "cure", "clinically proven" claims in app copy | CRITICAL | Google Health Misinformation, Apple 2.3.1 |
| 14.4 | Placeholder content | Grep for `lorem`, `TODO`, `FIXME`, `Coming soon`, `test`, `dummy`, `sample`, `xxx`, `asdf` in user-facing strings | CRITICAL | Apple 2.1 |
| 14.5 | Dead buttons / unfinished screens | Every visible button/route leads to working functionality | CRITICAL | Apple 2.1 |
| 14.6 | Other platform references | iOS build shows no "Android", "Google Play" text; Android build shows no "App Store"/"iPhone" text | WARN | Apple 2.3.10 |
| 14.7 | Support & contact | Help / Contact screen with real email or URL | CRITICAL | Apple 1.5 |
| 14.8 | About screen | App version, legal links, data attributions | WARN | — |
| 14.9 | Broken external links | All hard-coded URLs (legal, support, website) are valid HTTPS URLs (report list) | CRITICAL | Apple 2.1 |
| 14.10 | Assets licensing | Fonts (Lora, Jost, DM Sans — OFL) and images/illustrations are licensed; no copied stock/brand imagery | WARN | Apple 5.2, Google IP |
| 14.11 | Drug brand imagery | No pharmaceutical logos/packaging photos in assets | WARN | Apple 5.2 |

---

## 15. Stability, UX & Review Experience (Apple 2.1)

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 15.1 | **Production API URL** | No `localhost`, `127.0.0.1`, `10.0.2.2`, `192.168.*`, `ngrok`, staging URLs in production config | CRITICAL | Apple 2.1 |
| 15.2 | Env per build profile | `eas.json` production profile points to production env vars | CRITICAL | Apple 2.1 |
| 15.3 | Error boundaries | Global error boundary / Expo Router `ErrorBoundary` exists; no white-screen on JS error | WARN | Apple 2.1 |
| 15.4 | Network failure handling | API calls handle offline/timeouts with user-visible messages; no unhandled promise rejections (search for `.then(` without catch / missing try-catch in screens) | CRITICAL | Apple 2.1 |
| 15.5 | Brand-new user empty states | Every tab renders correctly for a brand-new account with zero data (reviewers often create a new account) | CRITICAL | Apple 2.1 |
| 15.6 | Small iPhone layouts | Layouts use safe areas & scroll; nothing cut off on small screens (iPhone SE size). Report hard-coded heights/widths | WARN | Apple 4.0 |
| 15.7 | iPad compatibility mode | iPhone-only apps still run on iPad in compatibility mode and reviewers may test there. Code check: no device-specific assumptions that break at iPad dimensions. Mark MANUAL for actual test | WARN | Apple 2.4.1 |
| 15.8 | Keyboard handling | Inputs not hidden by keyboard (KeyboardAvoidingView / scroll) on forms | WARN | Apple 4.0 |
| 15.9 | Loading states | No infinite spinners when API returns error | WARN | Apple 2.1 |
| 15.10 | Back navigation | Android back button behaves correctly; no trapped screens | WARN | Google quality |
| 15.11 | Dark mode | Either supported or forced light (`userInterfaceStyle`) — no unreadable text in dark mode | WARN | Apple 4.0 |
| 15.12 | Console noise | No `console.log` spam in production; no debug alerts | WARN | Apple 2.1 |
| 15.13 | Deep links | `myera://` routes open correct screens and don't crash when logged out | WARN | Apple 2.1 |

---

## 16. Payments & Monetization

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 16.1 | Any purchase flow? | Search for Stripe, RevenueCat, `react-native-iap`, `expo-in-app-purchases`, "subscribe", "buy", "pay", "checkout", "price", "$". Report all | (info) | Apple 3.1 |
| 16.2 | Digital unlocks | If any in-app feature is unlocked by payment → must use Apple IAP / Google Play Billing | CRITICAL | Apple 3.1.1, Google Payments |
| 16.3 | Clinical services / medication payments | If paying for clinic services or medication → must NOT use IAP/Play Billing (external processor) | CRITICAL | Apple 3.1.3(e), Google Payments (clinical services) |
| 16.4 | External purchase links | No buttons steering users to buy digital features outside the app | CRITICAL | Apple 3.1.1 |
| 16.5 | No ads | Confirm no ad SDKs (ties to 12.10) | (info) | Google Ads declaration |

---

## 17. OTA Updates & Hidden Functionality

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 17.1 | No hidden features | No feature flags / remote config that enable features not present at review (search `featureFlag`, `remoteConfig`, `isReviewer`, `reviewMode`, `hidden`, `secret menu`) | CRITICAL | Apple 2.3.1, 2.5.2 |
| 17.2 | No reviewer detection | No code that detects App Review (IP/region/account) to change behavior | CRITICAL | Apple 2.3.1 |
| 17.3 | OTA scope | `expo-updates` used only for JS fixes; no download/execution of arbitrary remote code | WARN | Apple 2.5.2 |
| 17.4 | Geo-different behavior | App doesn't change core functionality by region without disclosure | WARN | Google Deceptive Behavior |

---

## 18. Admin Features Inside the Mobile App

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 18.1 | Admin UI in mobile app? | Report whether any admin screens ship in the mobile binary | (info) | — |
| 18.2 | If yes, gated server-side | All admin actions validated server-side by role | CRITICAL | Security |
| 18.3 | Reviewer account is not admin | Demo/reviewer account (if seeded) has `role = member` | WARN | Apple 2.1 |

---

## 19. Reviewer Readiness (code-verifiable parts)

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 19.1 | Demo data seeding | Is there a seed script / SQL to create a reviewer account with realistic data (doses, weights, photos, food, community posts in both communities)? Report location or absence | WARN | Apple 2.1 |
| 19.2 | Reviewer can access community | Reviewer account isn't blocked by clinic-invite or approval gates | CRITICAL | Apple 2.1 |
| 19.3 | Backend production readiness | API `/health` route exists; Vercel config present; migrations folder complete and in order | WARN | Apple 2.1 |
| 19.4 | All migrations applied in order | Migration files are sequential, idempotent where needed; no destructive dev-only statements | WARN | — |

---

## 19A. Infrastructure, Services & Operations

These are things that can break the app **during review** even when the app code is correct, plus operational requirements for a health app. Check what the code/config can show; mark the rest MANUAL.

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 19A.1 | **Custom SMTP for auth emails** | Supabase Auth uses a custom SMTP provider (Resend / SendGrid / SES etc.), not Supabase's default sender. Check `supabase/config.toml` (`[auth.email.smtp]`), docs, or env vars. The default sender only delivers to project team members and is heavily rate-limited, so a reviewer signing up would never get the confirmation email. If not determinable → MANUAL | CRITICAL | Apple 2.1 |
| 19A.2 | Email sender & templates | Auth emails (confirm, reset, deletion confirmation) come from a clinic-domain address and use branded templates, not Supabase defaults | WARN | Apple 2.1 / trust |
| 19A.3 | Supabase plan (no auto-pause) | Production project is on a paid plan. Flag any "keep-alive"/ping scripts or workflows (sign of Free plan, which pauses after ~7 days of low activity and has no backups) | CRITICAL | Apple 2.1 |
| 19A.4 | **Vercel cron frequency vs plan** | List every cron in `vercel.json` with its schedule. Any cron running more than once per day requires Vercel Pro (Hobby = daily only, and Hobby is non-commercial use only). Plan itself → MANUAL | CRITICAL | Reminders / Vercel terms |
| 19A.5 | Google OAuth client IDs | iOS, Android (with release SHA-1 from Play App Signing), and web client IDs are configured for production; no dev-only client IDs in production config | CRITICAL | Apple 2.1 |
| 19A.6 | Apple Sign In config | Supabase Apple provider includes bundle ID `com.myerarx.app` as an authorized client ID (native ID-token flow). If not visible in code → MANUAL | CRITICAL | Apple 2.1 |
| 19A.7 | **Legacy `/shot-schedule` vs `/injection-schedules`** | Only ONE reminder system schedules notifications. If both are active, report the risk of duplicate reminders or reminders that keep firing after a schedule is deleted | WARN | Apple 2.1 |
| 19A.8 | Expo Push hygiene | Push receipts are checked; `DeviceNotRegistered` tokens are removed; push sending failures don't crash cron | WARN | Reliability |
| 19A.9 | Crash reporting | A crash/error reporting tool exists (e.g. Sentry) with PHI scrubbing (no request bodies, no health values). Absent → WARN | WARN | Ops / HIPAA |
| 19A.10 | Forced update mechanism | App checks a minimum supported version (from API/config) and can prompt users to update | WARN | Ops |
| 19A.11 | Admin account security | Admin console requires MFA for admin users (Supabase MFA / AAL2 enforced for admin role) | CRITICAL | HIPAA / Security |
| 19A.12 | Admin console not indexed | Admin site has `noindex` (meta robots or `robots.txt` disallow) and is not linked publicly | WARN | Security |
| 19A.13 | Audit logging | Admin actions on patient data (view member, suspend, move community, delete post) are logged with actor + timestamp | WARN | HIPAA |
| 19A.14 | Android release format | `eas.json` production Android profile builds an **AAB** (`buildType: app-bundle`, the default), not APK | CRITICAL | Google Play |
| 19A.15 | Backups | Database backups are enabled (paid Supabase plan) → MANUAL | WARN | HIPAA |

---

## 19B. Product, Community & Store-Asset Requirements

| ID | Check | Pass criteria | Severity | Ref |
|---|---|---|---|---|
| 19B.1 | **Display names** | Community shows a user-chosen display name (or first name + last initial) by default, never email or full legal name. Being visible in the community itself reveals that someone is a patient | CRITICAL | Privacy / HIPAA |
| 19B.2 | Profile photo optional | Avatar/profile photo is optional in onboarding and community | WARN | Apple 5.1.1(v) |
| 19B.3 | **Before/after photos blurred by default** | Community post photos (especially before/after) are blurred/hidden until the viewer taps, in addition to moderation (9.3) | WARN | Apple 1.1.4, Google UGC |
| 19B.4 | **Dose label on posts** | Dose label is optional, OFF by default, and clearly not presented as advice. Report whether it can be removed entirely (lowest risk) | WARN | Apple 1.4.1, Google Health Misinformation |
| 19B.5 | Calorie goal safety | Setting a calorie goal below ~1,200 kcal shows a "talk to your provider" warning | WARN | Apple 1.4.1 / user safety |
| 19B.6 | App lock option | Optional Face ID / passcode lock for the app (via `expo-local-authentication`). Absent → WARN | WARN | Health-app best practice |
| 19B.7 | **Rating / review prompts** | If the app asks for ratings: uses Apple's system prompt (`StoreReview` / `SKStoreReviewController`) and Google's In-App Review API only; no custom "rate us" gates; no rewards for reviews; never required to use a feature | CRITICAL | Apple 3.2.2(x), 5.6.1; Google Ratings & Reviews |
| 19B.8 | **Store assets suitable for 4+** | Any store screenshots/icon/preview assets in the repo (e.g. `assets/`, `store/`, `fastlane/`) contain no body/underwear photos, no before/after imagery, no needle close-ups, no weight-loss promises | CRITICAL | Apple 2.3.8, Google Metadata |
| 19B.9 | Single app / no duplicate bundle IDs | No multiple app variants/flavors with different bundle IDs for the same app (e.g. per-clinic copies) in `app.config` / `eas.json` | CRITICAL | Apple 4.3, 4.2.6 |
| 19B.10 | Sign-up gating matches distribution | Report how new users get access (open sign-up vs clinic invite/code). This must match the chosen distribution: **Unlisted** (clinic patients only) or **Public** (anyone can join) | WARN | Apple 3.2 |
| 19B.11 | Legal entity consistency | The clinic's legal entity name is the same in: Privacy Policy, Terms, in-app About/Support screen, and support email domain. No Torix / developer / freelancer names shown to users as the provider | CRITICAL | Apple 5.1.1(ix), Google Impersonation |
| 19B.12 | Terms of Service URL | A public HTTPS Terms of Service URL exists (Google shows it publicly for traders from March 2027) | CRITICAL | Google trader declaration |
| 19B.13 | Support contact | Support email/URL is on the clinic's domain and appears in-app | CRITICAL | Apple 1.5, Google contact policy |
| 19B.14 | No region lock in code | App doesn't block users in code by location/carrier (store availability settings are used instead) | WARN | Apple 3.2.2(v) |

---

## 20. Store-Console & Business Items (MANUAL — list in report as checklist)

The auditor cannot verify these. List each as 🧑 MANUAL in the report so the team can tick them off.

**Accounts**
- [ ] Apple Developer account is an **Organization** account owned by My Era Rx (the clinic) — Apple 5.1.1(ix)
- [ ] Google Play Console is an **Organization** account owned by My Era Rx with D-U-N-S verified — Google Developer Account policy (health apps)
- [ ] Android package name registered under Android developer verification
- [ ] Consider Apple **Unlisted App Distribution** if the app is for clinic patients only

**Apple App Store Connect**
- [ ] App Privacy labels completed (match data inventory 12.9) — Health & Fitness, Photos, Contact Info, User Content, Identifiers
- [ ] Age rating questionnaire answered (medical/wellness, user-generated content, social features) → expected 18+
- [ ] Privacy Policy URL + Support URL (with contact info) filled
- [ ] Description includes "not a medical device / consult your healthcare provider"
- [ ] Keywords contain no trademarked drug names (Ozempic, Wegovy, Mounjaro, Zepbound) or competitor app names — Apple 2.3.7
- [ ] Screenshots show real app in use on iPhone only; no Android imagery; no before/after body imagery; no weight-loss promises — Apple 2.3.3, 2.3.10
- [ ] Review notes: what the app is, clinic-patient audience, tracking-only (no dosing advice), community moderation process, demo account credentials
- [ ] Export compliance answered
- [ ] Category: Medical or Health & Fitness (choose deliberately)

**Google Play Console**
- [ ] Health apps declaration completed (e.g. medication management, nutrition/weight management, healthcare services)
- [ ] Data safety form completed (matches Apple labels) incl. data deletion questions + web deletion URL
- [ ] App access: reviewer credentials provided
- [ ] Content rating (IARC) questionnaire completed (UGC, medical content)
- [ ] Target audience: 18+ only
- [ ] Ads declaration: No ads
- [ ] Store description includes exact disclaimer: "not a medical device and does not diagnose, treat, cure, or prevent any medical condition" + consult a healthcare professional
- [ ] No testimonials, rankings ("#1", "Best"), or weight-loss guarantees in listing
- [ ] Privacy policy URL public, HTTPS, non-PDF, not editable

**Legal / HIPAA (not store rules, but required before handling patient data)**
- [ ] BAAs signed (or PHI kept off) for: Supabase, Vercel, Cloudinary, Expo Push, and any other vendor from 13.19
- [ ] Clinic confirms record-retention obligations → reflected in deletion copy (11.7)
- [ ] Terms of Use + Community Guidelines reviewed by clinic/legal

**Distribution & account decisions**
- [ ] Decide **Unlisted** (clinic patients only, direct link) vs **Public** distribution on Apple. If the app is only usable by clinic patients, public distribution risks a Guideline 3.2 rejection
- [ ] Store availability set to **United States only** (both stores)
- [ ] Google Play **trader declaration** completed (new accounts: at creation; all accounts by Feb 1, 2027). Clinic is a business → trader
- [ ] Public developer contact details on Google Play use the clinic's **business** phone, address, email (shown publicly from Mar 1, 2027 with D-U-N-S and Terms link)
- [ ] Every other Play Console declaration answered accurately: Ads (none), Advertising ID, Government apps (no), Financial features (no), News (no), Target audience (18+), Content rating, App access, Health apps, Data safety, any permission declarations
- [ ] Apple EU trader setup not needed if distribution is US-only

**Infrastructure & services (can break review)**
- [ ] Supabase on a paid plan (no auto-pause, backups on). Confirm HIPAA add-on / BAA availability for the plan
- [ ] Custom SMTP configured in Supabase Auth; sign-up + password reset emails tested to a non-team address
- [ ] Vercel on **Pro** (commercial use; cron more than once per day)
- [ ] Google Cloud OAuth consent screen set to **In production**, with app name, logo, privacy policy URL; release SHA-1 (from Play App Signing) added to Android OAuth client
- [ ] Apple: Sign in with Apple capability enabled for `com.myerarx.app`; key/Services ID configured in Supabase
- [ ] Admin accounts have MFA enabled
- [ ] Fresh reviewer demo account recreated before **every** submission (reviewers may delete it when testing account deletion)

**Google Play technical**
- [ ] Upload AAB, Play App Signing enabled
- [ ] Review the Play Console **Pre-launch report** for crashes/accessibility issues before sending for review

**Store assets**
- [ ] Screenshots, icon and preview video are suitable for a 4+ audience (Apple 2.3.8): no body/underwear/before-after photos, no needle close-ups
- [ ] No weight-loss promises, rankings ("#1", "Best") or testimonials in listings

**Legal (clinic's lawyer)**
- [ ] Decide whether app data is HIPAA PHI or consumer health data. If non-HIPAA: Washington My Health My Data Act (separate consumer-health-data privacy policy + consent) and FTC Health Breach Notification Rule may apply
- [ ] Clinic's record-retention answer in writing (decides whether account deletion purges everything or retains some records; deletion screen must say what's retained)
- [ ] BAAs signed for Supabase, Vercel, Cloudinary, Expo Push, email provider, crash reporting (or keep PHI off them)
- [ ] If the clinic will advertise GLP-1 treatment on Google/Meta ads: check LegitScript certification requirements first

**Ongoing**
- [ ] Annual compliance update planned: Apple minimum SDK (each spring) and Google target API level (each August)
- [ ] Optional: Apple Accessibility Nutrition Labels (not required at launch)
- [ ] If the app is later resold to other clinics: each clinic publishes its own branded app from its own developer account (Apple 4.2.6 / 4.3). Torix never publishes clinic apps under its own account

**Manual device testing**
- [ ] Fresh install → sign-up → every tab on a small iPhone and a large iPhone
- [ ] Run iPhone build on an iPad (compatibility mode) — no crashes/broken layouts
- [ ] Deny every permission → app still usable
- [ ] Airplane mode → graceful errors
- [ ] Account deletion end-to-end, then confirm data gone in DB + Cloudinary
- [ ] Sign in with Apple using "Hide My Email"

---

## 21. Quick Search Patterns (helpers for the auditor)

Use these (read-only) to speed up evidence gathering:

```
# Permissions / pickers
rg -n "launchImageLibraryAsync|launchCameraAsync|MediaLibrary|requestPermissionsAsync|getPermissionsAsync" apps/mobile
rg -n "READ_MEDIA|EXACT_ALARM|RECORD_AUDIO|AD_ID|blockedPermissions|microphonePermission" apps/mobile node_modules/*/android/src/main/AndroidManifest.xml

# Notifications text
rg -n "scheduleNotificationAsync|title:|body:" apps/mobile apps/api

# Secrets & env
rg -n "EXPO_PUBLIC_" .
rg -n "service_role|SERVICE_ROLE|CLOUDINARY_API_SECRET|USDA|api_key|secret" --hidden -g '!node_modules'
git ls-files | rg "\.env"

# Auth on routes
rg -n "router\.(get|post|put|patch|delete)|app\.use\(" apps/api
rg -n "requireAuth" apps/api

# Ownership checks
rg -n "\.eq\(\"id\"|\.eq\('id'|req\.params\.id" apps/api

# RLS
rg -n "enable row level security|create policy|using \(true\)" -i supabase/migrations

# Dosing logic
rg -n -i "recommend|suggest|titrat|nextDose|escalat|should take|increase.*dose" apps packages

# Placeholders / dev URLs
rg -n -i "lorem|todo|fixme|coming soon|localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168|ngrok" apps packages

# Logging PHI
rg -n "console\.(log|info|debug)" apps/api apps/mobile

# Analytics / ads SDKs
rg -n "firebase|analytics|segment|mixpanel|amplitude|appsflyer|adjust|branch|facebook|mobile-ads|posthog|sentry|bugsnag|datadog|logrocket" -g 'package.json'

# Payments
rg -n -i "stripe|revenuecat|react-native-iap|in-app-purchase|checkout|subscribe" apps packages

# Hidden features
rg -n -i "featureflag|remoteconfig|isreviewer|reviewmode" apps packages

# Account deletion
rg -n -i "delete.*account|deleted_at|soft.?delete|auth\.admin\.deleteUser|appleid\.apple\.com/auth/revoke" apps supabase

# Infrastructure (19A)
rg -n -i "smtp|crons|schedule\"|buildType|keep.?alive|ping" supabase vercel.json apps/*/vercel.json apps/mobile/eas.json .github
rg -n -i "sentry|bugsnag|minVersion|min_version|forceUpdate|mfa|aal2|noindex|robots" apps

# Product & store assets (19B)
rg -n -i "displayName|display_name|full_name|avatar|blur|dose_label|doseLabel|calorie_goal|LocalAuthentication" apps packages
rg -n -i "StoreReview|requestReview|rate (us|the app)" apps/mobile
```

---

## 22. REQUIRED REPORT FORMAT

Write the report to the chat (do NOT create a file unless the user asks). Use exactly this structure:

### A. Executive Summary
- Total checks: N
- ✅ PASS: n | ⚠️ WARN: n | ❌ CRITICAL: n | ❓ UNVERIFIED: n | 🧑 MANUAL: n | ➖ N/A: n
- **Submission verdict:** `READY` (0 CRITICAL, 0 UNVERIFIED in sections 1–19B) / `NOT READY`
- Top 10 blockers (one line each, with ID)

### B. ❌ CRITICAL Findings (all of them)
For each:
```
[ID] Title
Status: ❌ CRITICAL
Rule: (Apple x.x / Google policy name)
Evidence: path/file.ts:LINE — short quote or description
Why it fails: one or two sentences
What needs to change (description only — DO NOT implement): one or two sentences
```

### C. ⚠️ WARN Findings
Same format as B.

### D. ❓ UNVERIFIED Items
ID + what evidence is missing + where you looked.

### E. Full Results Table
| ID | Check | Status | Evidence (file:line) | Note |
|---|---|---|---|---|
(every item from sections 1–19B, in order)

### F. Generated Inventories
1. **iOS permission strings table** (from 2.1)
2. **Android permissions table** (from 3.1)
3. **Notification texts table** (from 6.1)
4. **API route auth/ownership table** (from 13.5 / 13.6): Method | Path | requireAuth | Ownership check | Admin check | Status
5. **RLS table** (from 13.9): Table | RLS enabled | Policies | Status
6. **Data inventory** (from 12.9): Field | Collected in | Stored in | Shared with | Purpose | Linked to user
7. **Third-party SDKs & vendors** (from 12.10 / 13.19)
8. **Account deletion coverage** (from 11.3): Table/Asset | Deleted? | How | Status

### G. 🧑 MANUAL Checklist
Reproduce Section 20 as an unchecked list.

---

**Reminder to the auditor: this is a validation pass only. Make NO changes to the codebase.**
