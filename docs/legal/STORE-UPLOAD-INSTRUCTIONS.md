# My Era Rx — Privacy Policy & Terms: Store Upload Instructions

These documents were written for **My Era Rx** (`com.myerarx.app`) while following:

- [Google Play — Privacy policy requirements](https://support.google.com/googleplay/android-developer/answer/9859455)
- [Google Play — Health apps / health data policy](https://support.google.com/googleplay/android-developer/answer/16679511)
- [Apple — App Privacy / Privacy Policy URL](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- Apple App Store Review Guidelines (account deletion, UGC moderation, no misleading medical claims)

## Critical: Play Console does NOT accept a PDF as the Privacy Policy

Google Play requires:

- An **active, public HTTPS webpage URL**
- **Not a PDF / downloadable file**
- No login wall, no geofencing
- Must disclose collection, use, and sharing of personal / sensitive data

So:

1. Use the **PDF** to review / send to client.
2. Host the same content as an **HTML page** (files already in this folder).
3. Paste the **URL** into Play Console and App Store Connect.

Current hosted URLs:

- Privacy: `https://myerax-legal-rkf5.vercel.app/privacy/`
- Terms: `https://myerax-legal-rkf5.vercel.app/terms/`
- Delete account / data: `https://api-my-era-rx.vercel.app/legal/delete-account`

## Files in this folder

| File | Use |
|------|-----|
| `MyEra-RX-Privacy-Policy.pdf` | Review / print / client share |
| `MyEra-RX-Terms-and-Conditions.pdf` | Review / print / client share |
| `privacy-policy.html` | Host this URL in Play + Apple (confirmed copy) |
| `terms-and-conditions.html` | Host this URL (confirmed copy) |

## Confirmed entity details (already filled in HTML)

- Operator: **My Era RX LLC**
- Support email: **Support@myerarx.com**
- Website: **https://myerarx.com**
- Address: **7901 4th St N, Suite 300, St. Petersburg, FL 33702**
- Effective date: **December 4, 2026**
- Minimum age: **18**
- Deletion timeframe: **within 30 days**
- Governing law: **Florida, United States**

## Google Play Console steps

1. Open app → **Monitor and improve → Policy and programs → App content**
2. **Privacy Policy** → enter the public **webpage URL** (not the PDF)
3. Complete **Data safety** form to match this policy (account, health/fitness, photos, etc.)
4. Complete **Health apps declaration** (dose/weight/measurements tracking)
5. Keep a privacy policy link or text available **inside the app** as well
6. Account deletion URL: `https://api-my-era-rx.vercel.app/legal/delete-account`
7. Optional data deletion URL: `https://api-my-era-rx.vercel.app/legal/delete-account#delete-data`

## Apple App Store Connect steps

1. App → **App Privacy** → enter Privacy Policy **URL**
2. Answer App Privacy questionnaire consistently with this policy
3. Ensure **account deletion** path exists (in-app Me → Delete account, plus web URL above)
4. If using Sign in with Apple, keep Apple auth configured and disclosed

## What these docs already cover for review

- Health / progress data disclosure + not for ads/sale
- Auth (email, Google, Apple)
- Gender disclosed for community placement
- Photos, notifications, community UGC + reporting / blocking / 24h moderation
- Named processors (Supabase, Vercel, Cloudinary, Expo, Apple, Google, HighLevel, OFF, USDA)
- Medical disclaimer (not a medical device / not medical advice)
- Account deletion / retention (30 days; deletion record 2 years)
- Age requirement (18+)
- Apple App Store additional terms

**Note:** These are practical store-submission drafts, not formal attorney advice. Have the client/lawyer review if they want legal sign-off.
