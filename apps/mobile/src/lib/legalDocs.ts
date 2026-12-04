import { DELETE_ACCOUNT_URL, PRIVACY_URL, SUPPORT_EMAIL } from './legalVersions';

export type LegalSection = {
  heading?: string;
  subheading?: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalDoc = {
  slug: 'privacy' | 'terms';
  title: string;
  subtitle: string;
  sections: LegalSection[];
};

const OPERATOR = 'My Era RX LLC';
const APP = 'My Era Rx';
const ADDRESS = '7901 4th St N, Suite 300, St. Petersburg, FL 33702';
const DELETE_DATA_URL = `${DELETE_ACCOUNT_URL}#delete-data`;

export const LEGAL_DOCS: Record<'privacy' | 'terms', LegalDoc> = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    subtitle: `${APP} · Effective December 5, 2026 · Operator: ${OPERATOR}`,
    sections: [
      {
        paragraphs: [
          `This Privacy Policy explains how ${OPERATOR} ("My Era Rx", "we", "us") collects, uses, shares and protects information in the ${APP} mobile app (the "App"). Section 7 is also our Consumer Health Data Privacy Policy. Please read this policy together with our Terms of Use.`,
        ],
      },
      {
        heading: '1. Who we are',
        paragraphs: [
          `${OPERATOR}, ${ADDRESS}, United States.`,
          `Email: ${SUPPORT_EMAIL} · Website: https://myerarx.com`,
        ],
      },
      {
        heading: '2. The App is not medical care',
        paragraphs: [
          'My Era Rx is a personal tracking and community tool. It is not a medical device and does not diagnose, treat, cure or prevent any medical condition. What you enter in the App is for your own tracking. It is not part of your medical record and is not sent to your healthcare provider.',
        ],
      },
      {
        heading: '3. Information we collect',
        paragraphs: ['We collect only what you give us in the App and the basic technical information needed to run it.'],
      },
      {
        subheading: 'Account information',
        bullets: [
          'Name and email address',
          "Password (stored securely by our sign-in provider; we can't see it)",
          'If you sign in with Apple or Google: a user identifier and the email address the provider shares (with Apple, this may be a private relay address)',
        ],
      },
      {
        subheading: 'Profile information',
        bullets: [
          'Display name and optional profile photo',
          'Height, and starting, current and goal weight',
          "Gender, used to place you in a community (Women's or Men's; Non-binary and Other members choose)",
          'Unit preference (lb/in or kg/cm)',
        ],
      },
      {
        subheading: 'Health and tracking information (sensitive)',
        bullets: [
          'Medications, dose logs and regimens you enter',
          'Injection schedules and reminder settings',
          'Weight logs and body measurements',
          'Food logs, calories, macros and calorie goal',
          'Progress photos (private to you)',
        ],
      },
      {
        subheading: 'Community information',
        bullets: [
          'Posts, comments, likes and photos you share',
          'Optional details you add to a post (weight change, before/after photos, dose label)',
          'Reports you submit and members you block',
        ],
      },
      {
        subheading: 'Notifications',
        bullets: ['A push notification token for your device and your notification preferences'],
      },
      {
        subheading: 'Deletion and support requests',
        bullets: [
          'The email address and any message you send us, including deletion requests made on our website',
        ],
      },
      {
        subheading: 'Technical information',
        bullets: [
          'When the App connects to our servers, our hosting providers process your IP address and basic request information (such as time, app version and errors) to deliver the service, fix problems and prevent abuse. These logs are kept for up to 30 days.',
        ],
        paragraphs: [
          "What we don't collect: the App doesn't request your location, contacts or browsing history, and doesn't use advertising identifiers. The App contains no advertising and no third-party advertising or tracking tools. We don't track you across other companies' apps or websites.",
        ],
      },
      {
        heading: '4. Device permissions',
        bullets: [
          'Camera and photos: only when you choose to add a progress, profile or post photo.',
          'Notifications: for reminders and announcements, if you allow them. The App works without them.',
        ],
        paragraphs: ['You can change these permissions at any time in your device settings.'],
      },
      {
        heading: '5. How we use your information',
        paragraphs: ['We use your information to:'],
        bullets: [
          'Create, secure and support your account',
          'Provide tracking, charts, reminders and the food diary',
          'Run the community, including moderation and safety (reviewing reports and removing content that breaks our rules)',
          "Send reminders and announcements you've allowed",
          'Respond to your questions and deletion requests',
          'Keep the App working and secure, and prevent abuse',
          'Comply with the law',
        ],
      },
      {
        paragraphs: [
          "We won't use your information for a new purpose without telling you first and, where the law requires, asking for your consent.",
        ],
      },
      {
        heading: '6. Your health information',
        paragraphs: [
          "We don't sell your health information or any other personal information. We don't use or share your health information for advertising or marketing, and we don't share it with data brokers.",
        ],
      },
      {
        heading: '7. Consumer Health Data Privacy Policy',
        paragraphs: [
          'This section applies to "consumer health data" under laws such as Washington\'s My Health My Data Act and Nevada\'s similar law. It applies to all users.',
        ],
        bullets: [
          'What we collect: the health and tracking information in section 3, your gender, and health details you choose to add to community posts.',
          'Why: only to provide the App features you use, as described in section 5.',
          'Where it comes from: directly from you, when you enter it in the App.',
          'Who receives it: our service providers listed in section 8, which process it only on our behalf to run the App. Members of your community see only health details you choose to post. We don\'t sell it and don\'t share it with any other third party, except where the law requires (see section 8).',
          'Your consent: we collect consumer health data only with your consent, which you give separately when you create your account. You can withdraw it by deleting that data or your account (see section 10).',
          'Your rights: you can ask us to confirm whether we collect your consumer health data, give you access to it, list the third parties and service providers we share it with, and delete it.',
        ],
      },
      {
        paragraphs: [
          `How to make a request: email ${SUPPORT_EMAIL} from your account's email address with the subject "Health data request". We may need to verify your identity. We respond within 45 days.`,
          'Appeals: if we decline your request, you can appeal by replying with the subject "Appeal" within 30 days.',
        ],
      },
      {
        heading: '8. How we share information',
        paragraphs: [
          "We don't sell personal information. We share it only as follows.",
          'Service providers that process data on our behalf, under contract, only to run the App:',
        ],
        bullets: [
          'Supabase — Account sign-in and database',
          'Vercel — Hosting of our server',
          'Cloudinary — Private storage and delivery of photos',
          'Expo — Delivery of push notifications',
          'Apple and Google — Sign in with Apple and Google sign-in, if you use them; delivery of notifications',
          'HighLevel (LC Email) — Sending account and deletion emails',
          'Open Food Facts and USDA FoodData Central — Food search. Your search words are sent without your name or account details.',
        ],
      },
      {
        paragraphs: [
          'Other members. Your display name, profile photo and anything you post are visible to members of your community. Your tracking data and progress photos are not shown to other members unless you add them to a post.',
          'Clinic staff. Authorized My Era Rx staff use a separate admin console to moderate the community and support your account. In it they can see your name, email address, community and account status; community posts, comments and the reports made about them; and any account-deletion request you send through our website. Staff can remove posts and comments, suspend accounts, move a member between communities and publish announcements. The admin console does not give staff access to your tracking data (doses, injection schedules, weights, measurements or food logs), your progress photos or your profile photo.',
          'Legal and safety. When we believe in good faith that the law requires it (for example, a valid court order), or to protect the safety of a person.',
          `Business transfers. If ${OPERATOR} is involved in a merger, acquisition or sale of assets, your information may transfer to the new owner, who must continue to protect it as this policy describes.`,
        ],
      },
      {
        heading: '9. How long we keep information',
        paragraphs: [
          `We keep your information while your account is active. You can delete some items directly in the App and ask us to delete the rest (see ${DELETE_DATA_URL}).`,
          'When you delete your account, we permanently delete your account and its data, including your community content and photos, within 30 days. After that:',
        ],
        bullets: [
          'Database backups that contain your data are overwritten within 30 days of deletion.',
          'Server logs are deleted within 30 days.',
          'We keep a record of the deletion request (email address and dates, no health data) for 2 years to show we completed it.',
        ],
      },
      {
        paragraphs: [
          'We keep other information longer only if the law requires it or we need it for a legal claim. In that case we keep only what is needed, only for as long as it is needed.',
        ],
      },
      {
        heading: '10. Your choices and rights',
        bullets: [
          'View and edit: your profile and logs in the App',
          `Delete specific data: in the App or by email (see ${DELETE_DATA_URL})`,
          `Delete your account: in the App (Me → Delete account) or at ${DELETE_ACCOUNT_URL}`,
          'Notifications: turn reminders and announcements on or off in the App or in your device settings',
          `Questions or requests: email ${SUPPORT_EMAIL}`,
        ],
        paragraphs: [
          'Residents of some US states have additional privacy rights. Section 7 explains how to use them, and you can also contact us at any time.',
        ],
      },
      {
        heading: '11. Security',
        paragraphs: [
          "We use reasonable safeguards to protect your information. These include encryption in transit (HTTPS), private photo storage, and access limited to authorized systems and staff. No method of storage or transmission is completely secure, so we can't guarantee absolute security. If a security breach affects your information, we will notify you as the law requires.",
        ],
      },
      {
        heading: '12. Age requirement',
        paragraphs: [
          "The App is for adults aged 18 and older. We don't knowingly collect information from anyone younger. If you believe a minor has created an account, contact us and we will delete it.",
        ],
      },
      {
        heading: '13. Where we operate',
        paragraphs: [
          'The App is offered only in the United States. We and our service providers store and process data mainly in the United States.',
        ],
      },
      {
        heading: '14. Changes to this policy',
        paragraphs: [
          "We may update this policy. We'll post the new version on this page with a new effective date. If we make a material change, we'll notify you in the App or by email before it takes effect. Where the law requires, we'll ask for your consent.",
        ],
      },
      {
        heading: '15. Contact us',
        paragraphs: [`${OPERATOR}, ${ADDRESS}`, SUPPORT_EMAIL],
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms of Use',
    subtitle: `${APP} · Effective December 5, 2026 · Operator: ${OPERATOR}`,
    sections: [
      {
        paragraphs: [
          `These Terms are an agreement between you and ${OPERATOR} ("My Era Rx", "we", "us") for use of the ${APP} mobile app (the "App"). By creating an account or using the App, you agree to these Terms and to our Privacy Policy at ${PRIVACY_URL}. If you don't agree, don't use the App.`,
          'Please read carefully. Sections 2, 13, 14 and 15 explain that the App is not medical care and limit our responsibility. Section 17 explains how disputes are handled.',
        ],
      },
      {
        heading: '1. Eligibility and your account',
        paragraphs: [
          `You must be at least 18 years old and live in the United States to use the App. You must give accurate account information and keep your login details secure. You are responsible for activity on your account. Tell us right away at ${SUPPORT_EMAIL} if you think someone else has used it.`,
        ],
      },
      {
        heading: '2. Not medical care',
        paragraphs: [
          'The App is a personal tracking and community tool. It is not a medical device and does not diagnose, treat, cure or prevent any medical condition. It does not provide medical advice, prescriptions or dosing recommendations. Using the App does not create a doctor-patient or other healthcare relationship with us, even if you are also a patient of a clinic connected with My Era Rx.',
        ],
        bullets: [
          'Take medication only as prescribed by your healthcare provider.',
          'Always consult your healthcare provider before starting, stopping or changing any medication, diet or health program.',
          "Content posted by other members is their personal experience, not medical advice. We don't check it for accuracy.",
          "Results vary from person to person. We don't promise any weight loss or health result.",
        ],
      },
      {
        paragraphs: [
          'Do not use the App for medical emergencies. If you think you have a medical emergency, call 911.',
        ],
      },
      {
        heading: '3. Accuracy of information',
        paragraphs: [
          'You are responsible for the information you log. Nutrition values come from third-party food databases (Open Food Facts and USDA FoodData Central) and are estimates that may be incomplete or wrong. Charts and summaries reflect only what you enter.',
        ],
      },
      {
        heading: '4. Community guidelines',
        paragraphs: [
          'The community is a supportive space for members. There is no tolerance for objectionable content or abusive users. You may not post or share:',
        ],
        bullets: [
          'Harassment, bullying, threats, hate speech or body-shaming',
          'Nudity, underwear or sexually suggestive photos, or sexual content',
          'Medical or dosing advice to other members, or encouragement of unsafe medication use or unsafe weight loss',
          'Offers to buy, sell, trade or source medication',
          "Other people's personal or health information",
          'Spam, scams, advertising or links to sell products',
          "Impersonation, illegal content, or content that infringes someone else's rights",
        ],
      },
      {
        paragraphs: [
          "Health details on posts (weight change, before/after photos, dose label) are optional. Anything you post is visible to members of your community, so think before sharing personal information. Members are responsible for what they post. We don't pre-screen posts and don't endorse member content.",
        ],
      },
      {
        heading: '5. Reporting, blocking and moderation',
        bullets: [
          'You can report any post, comment or member in the App.',
          'You can block a member. You will no longer see their posts or comments.',
          'We review reports promptly, generally within 24 hours. We remove content that breaks these guidelines and may suspend or permanently remove the member who posted it.',
          'We may also remove content or restrict accounts without a report to keep the community safe.',
        ],
        paragraphs: [
          "Moderation decisions are at our discretion. We aren't obligated to monitor the community, and we aren't responsible for content we haven't yet removed.",
        ],
      },
      {
        heading: '6. Your content and feedback',
        paragraphs: [
          'You keep ownership of what you post. You give us a worldwide, non-exclusive, royalty-free licence to host, store, display and distribute your content only to operate the App. This licence ends when you delete the content or your account. You confirm you have the right to post your content. We may remove any content at any time.',
          'If you send us ideas or feedback, we may use them without any obligation to you.',
        ],
      },
      {
        heading: '7. Acceptable use',
        paragraphs: [
          "Use the App only for lawful, personal, non-commercial purposes. You may not misuse the App: no copying, reverse engineering or scraping; no interfering with its security or operation; and no accessing other members' accounts or data.",
        ],
      },
      {
        heading: '8. Reminders and notifications',
        paragraphs: [
          'Reminders and announcements are optional. You can turn them off in the App or in your device settings. Reminders depend on your device, settings and connection and may be late or not arrive. Do not rely only on App reminders for your medication schedule.',
        ],
      },
      {
        heading: '9. Third-party services',
        paragraphs: [
          "The App uses third-party services such as Sign in with Apple, Google sign-in and food databases. Their own terms apply when you use them. We aren't responsible for third-party services or their content.",
        ],
      },
      {
        heading: '10. Changes to the App',
        paragraphs: [
          "We may change, add or remove features, or suspend or discontinue the App, at any time. Keep your own copy of any information that is important to you. To the extent the law allows, we aren't responsible for loss of data.",
        ],
      },
      {
        heading: '11. Ending your use and account deletion',
        paragraphs: [
          `You may stop using the App at any time. You can delete your account and data in the App (Me → Delete account) or at ${DELETE_ACCOUNT_URL}. Deletion is permanent and is completed within 30 days, as described in the Privacy Policy.`,
          'We may suspend or end your access if you break these Terms, if the law requires it, or to protect members or the App. Sections 2, 6 and 12 to 19 continue to apply after your use ends.',
        ],
      },
      {
        heading: '12. Our app and brand',
        paragraphs: [
          `The App, its design, text, graphics and software, and the My Era Rx name and logo, belong to ${OPERATOR} or its licensors. We give you a limited, personal, non-transferable, revocable licence to use the App under these Terms. No other rights are granted.`,
        ],
      },
      {
        heading: '13. Disclaimers',
        paragraphs: [
          'The App is provided "as is" and "as available". To the extent the law allows, we make no warranties of any kind, express or implied, including warranties of merchantability, fitness for a particular purpose, accuracy and non-infringement. We don\'t warrant that the App will be uninterrupted or error-free, or that information in it (including nutrition data and member content) is accurate or complete.',
        ],
      },
      {
        heading: '14. Your health decisions',
        paragraphs: [
          'You use the App at your own risk. Decisions about medication, diet, exercise and your health are between you and your healthcare provider. To the extent the law allows, we are not responsible for any injury, illness or other health result arising from your use of the App, from reminders, or from content posted by other members.',
        ],
      },
      {
        heading: '15. Limitation of liability',
        paragraphs: [
          `To the extent the law allows, ${OPERATOR} and its owners, members, managers, employees and agents are not liable for any indirect, incidental, special, consequential or punitive damages, or for loss of data, profits or goodwill, arising from or relating to the App or these Terms. Our total liability for all claims is limited to the greater of the amount you paid us in the 12 months before the claim or USD $50. Some laws don't allow some of these limits. Where those laws apply, our liability is limited to the fullest extent they permit.`,
        ],
      },
      {
        heading: '16. Indemnity',
        paragraphs: [
          `To the extent the law allows, you agree to defend, indemnify and hold harmless ${OPERATOR} and its owners, members, managers, employees and agents from claims, losses and costs (including reasonable legal fees) arising from your content, your misuse of the App, or your breach of these Terms.`,
        ],
      },
      {
        heading: '17. Disputes and governing law',
        bullets: [
          `Talk to us first. Before starting any legal claim, email ${SUPPORT_EMAIL} with a description of the issue. We'll both try in good faith to resolve it within 30 days.`,
          'Governing law. These Terms are governed by the laws of the State of Florida, United States, without regard to its conflict-of-law rules.',
          'Where. Any claim must be brought in the state or federal courts in Pinellas County, Florida, and you and we agree to their jurisdiction. You may still bring an individual claim in small claims court where you live, if it qualifies.',
          'Individual claims only. To the extent the law allows, claims must be brought individually, not as a plaintiff or class member in a class or representative action.',
          'Time limit. To the extent the law allows, any claim must be brought within one year after it arises.',
        ],
      },
      {
        heading: '18. Changes to these Terms',
        paragraphs: [
          "We may update these Terms. We'll post the new version on this page with a new effective date. If we make a material change, we'll notify you in the App or by email before it takes effect. Continuing to use the App after the change means you accept the updated Terms.",
        ],
      },
      {
        heading: '19. General',
        paragraphs: [
          "These Terms and the Privacy Policy are the whole agreement between you and us about the App. If any part is found unenforceable, the rest stays in effect. If we don't enforce a right, we haven't waived it. You may not transfer these Terms; we may transfer them to a successor. You agree that we may send notices to you electronically, in the App or by email.",
        ],
      },
      {
        heading: '20. Additional terms for Apple devices',
        paragraphs: ["If you downloaded the App from Apple's App Store:"],
        bullets: [
          `These Terms are between you and ${OPERATOR} only, not Apple. ${OPERATOR}, not Apple, is solely responsible for the App and its content.`,
          'Your licence is a limited, non-transferable licence to use the App on Apple devices you own or control, as permitted by the App Store Terms of Service.',
          'Apple has no obligation to provide maintenance or support for the App.',
          'If the App fails to conform to any applicable warranty, you may notify Apple and Apple will refund the purchase price, if any. Apple has no other warranty obligation for the App.',
          `${OPERATOR}, not Apple, is responsible for addressing any claims relating to the App, including product liability claims, claims that the App fails to meet legal or regulatory requirements, and consumer protection claims.`,
          `If anyone claims the App infringes their intellectual property rights, ${OPERATOR}, not Apple, is responsible for investigating, defending and settling that claim.`,
          'You confirm you are not located in a country subject to a US government embargo and are not on any US government list of prohibited or restricted parties.',
          'Apple and its subsidiaries are third-party beneficiaries of these Terms and may enforce them against you.',
        ],
      },
      {
        heading: '21. Contact us',
        paragraphs: [`${OPERATOR}, ${ADDRESS}`, SUPPORT_EMAIL],
      },
    ],
  },
};
