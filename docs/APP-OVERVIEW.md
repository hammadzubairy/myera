# My Era-RX — App Overview

**My Era-RX** is the member companion app for **My Era Rx** patients. It helps clinic members track medication doses, weight and body progress, nutrition, injection reminders, and a moderated peer community.

It is a personal tracking tool — **not** medical care or advice.

| | |
|---|---|
| **Store name** | My Era-RX |
| **Bundle ID** | `com.myerarx.app` |
| **Deep link** | `myera://` |
| **Version** | 1.0.0 |

---

## Who it’s for

Clinic members on injectable / dose-based regimens (for example GLP-1–style weight-management care) who need:

- Daily logging and dose history
- Injection schedules and reminders
- Progress visualization (weight, measurements, photos)
- Gender-based peer community
- Clinic announcements

---

## Core functionality

### Today & dosing

- Daily hub with live progress and dose context
- Multi-medication regimens (start, change, stop)
- Dose logs by date and amount
- Per-product injection schedules (weekdays + time)
- Local injection reminders via push notifications

### Progress

- Weight logs and charts (1M / 2M / All) with dose markers
- Measurements: waist, hips, and custom types
- Progress photos with compare, crop, and edit
- Unit preference: `lb_in` or `kg_cm` (storage remains lb / inches)

### Food

- Meal diary: breakfast, lunch, dinner, snack
- Calories and macros vs a personal calorie goal
- Food search: built-in common foods, **Open Food Facts**, optional **USDA FoodData Central**

### Community & clinic

- Women’s and Men’s communities
- Posts (optional weight change, before/after photos, dose label)
- Likes, comments, guidelines gate, report/hide; posts go live immediately — admin removes + deletes images on violation
- Clinic announcements (audience, pin, push, publish)
- Hard account delete (auth user + cascaded data + Cloudinary purge; web deletion request page)

### Auth & onboarding

- Email/password, Google, and Apple Sign-In
- Profile onboarding: name, photo, height, start/current/goal weight, gender
- Gender maps to community; Non-binary / Other can pick a community

### Admin

Restricted to profiles with `role = admin`:

- Reported posts and all posts
- Members (suspend, move community)
- Community change requests
- Announcements management

---

## Mobile experience

Five primary tabs plus auth, onboarding, and feature screens:

| Tab / area | Role |
|---|---|
| **Today** | Live progress + dose hub and daily actions |
| **Food** | Calorie diary and macros vs goal |
| **Progress** | Weight, measurements, progress photos |
| **Community** | Gender community feed and posts |
| **Me** | Profile, units, notifications, schedules |
| **Auth / onboarding** | Sign-in providers and profile setup |

---

## Architecture

npm workspaces monorepo:

```
apps/mobile      Expo Router app (iOS / Android)
apps/api         Express API (local + Vercel)
apps/admin       Vite React admin console
packages/shared  Types, Zod schemas, brand tokens, helpers
supabase/migrations  Postgres schema + RLS
docs/            Legal and project docs
reference/       FRS + design HTML
```

**Typical data flow**

1. Mobile authenticates with **Supabase Auth**
2. JWT is sent to the **Express API** (`requireAuth`)
3. API uses the Supabase **service role** for database access
4. Images upload via **Cloudinary** signed uploads
5. Push delivered through **Expo Push** (plus local injection reminders)

---

## Tech stack

| Layer | Tools & technologies |
|---|---|
| **Mobile** | Expo 57, Expo Router, React Native 0.86, React 19, Reanimated, SVG, Secure Store, Image Picker, Notifications, Apple Auth |
| **Auth** | Supabase Auth — email/password, Google, Apple |
| **API** | Node ≥20, Express 4, Zod, CORS, dotenv, tsx |
| **Database** | Supabase Postgres with RLS |
| **Media** | Cloudinary |
| **Food data** | Open Food Facts; optional USDA FDC |
| **Push** | `expo-notifications` + Expo Push HTTP API; Vercel cron for reminders |
| **Admin** | Vite 6, React 19, Supabase client |
| **Shared** | TypeScript, Zod, brand tokens (Deep Teal / Aged Ivory / Soft Rose; Lora, Jost, DM Sans) |
| **Hosting** | API on Vercel; native mobile builds |
| **Quality** | TypeScript across apps; Playwright at repo root |

---

## API surface

Key route mounts (`apps/api`):

| Prefix | Domain |
|---|---|
| `/me` | Profile, onboarding, today summary |
| `/doses` | Regimens and dose logs |
| `/injection-schedules` | Per-product weekday schedules |
| `/shot-schedule` | Legacy/global shot schedule + snooze |
| `/weights` | Weight logs and chart data |
| `/measurements` | Types, summary, logs |
| `/photos` | Progress photos |
| `/food` | Search, day diary, goal |
| `/community` | Feed, posts, likes, comments, report/hide |
| `/announcements` | List, unread, pinned, mark read |
| `/push` | Device token and notification prefs |
| `/uploads` | Cloudinary sign / image |
| `/account` | Hard-delete account (+ `/account/deletion-request`, `/legal/delete-account`) |
| `/admin` | Reports, members, posts, announcements, cron |
| `/health` | Health check |

---

## Database migrations

| Migration | Focus |
|---|---|
| `20261016000000_day1_foundation.sql` | Communities, profiles, doses, weights, measurements, push, shot schedules, RLS |
| `20261017000000_day2_photos_food_community.sql` | Calorie goal, photos, food logs, community posts/likes/comments/reports |
| `20261020000000_day3_notifications_admin.sql` | Roles, suspend/delete, moderation, announcements, reminder fields |
| `20261028000000_injection_schedules.sql` | Per-product injection schedules |
| `20261104000000_units_kg_cm.sql` | Units preference (`lb_in` \| `kg_cm`) |
| `20261113000000_multi_dose.sql` | Multiple active medications |

---

## Brand

UI tokens and copy follow the reference design:

- **Colors:** Deep Teal `#0F3D46`, Aged Ivory `#EDE3D5`, Soft Rose accents
- **Fonts:** Lora, Jost, DM Sans
- **Reference:** `reference/myera-app-design (3).html`

---

## Run locally

1. Copy `.env.example` to `.env` and fill Supabase + Cloudinary values. Set mobile `EXPO_PUBLIC_*` only for public values (Supabase URL, anon key, API URL, OAuth client IDs) — never service role, Cloudinary secret, JWT, or CRON.
2. Apply migrations under `supabase/migrations` (includes store-readiness hardening).
3. Enable Email, Google, and Apple in Supabase Auth; add redirect `myera://`. Set Apple revoke env vars for account deletion.
4. Host `/legal/delete-account` on the API (Google Play web deletion URL) and set `CRON_SECRET`.
5. Install and run:

```bash
npm install
npm run shared:build
npm run api
npm run mobile
# optional
npm run admin
```

---

## Related docs

- [README.md](../README.md) — setup and Day 1 scope
- [docs/legal/](./legal/) — privacy policy and terms
