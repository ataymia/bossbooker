# B⁴ by VIXARYN — public site

Static public pages, shared responsive theme, no dependency install. Public site only; client platform is separate. Existing portal hostname: https://portal.bossbooker.com/ (confirm production DNS and login before release). Existing public contact: (602) 842-2772 and help@bossbooker.com; replace when owner confirms new domain. Pricing deliberately omitted pending approved matrix. The owner-approved official signature logos are assets/b4-signature-light.webp and assets/b4-signature-dark.webp. Keep their hover tilt and theme selection. The approved transparent atom artwork is assets/b4-atom.webp; the four orbital buttons are separate accessible links. Do not replace these assets with text approximations. Official pillar order: BOOK, BUILD, BRAND, BETTER.

## Shared Firebase review workflow
Public site calls b4PublicReviews in the existing bossbookerportal Firebase project (us-west2). The portal repository owns the backend, security rules and moderation screen. No Cloudflare review database is needed. Deploy and configure the backend before release; verify approved-only results and actual submission receipts. Public site can stay on its current host or use an additional Firebase Hosting site in the same project. Confirm allowed domains before deployment.

## Security
The previous browser-only dashboard is retired; old browser analytics credential removed from the active script. Treat any previously committed credentials as compromised and rotate/revoke them outside this repository. No public page loads the old browser-local lead capture or analytics scripts. Check hosting config and old cached assets. Historical commits still contain old code. Do not use old admin access as real authentication.

## Check before publishing
Serve root using a static HTTP server for visual checks; test 320px through desktop, keyboard, reduced motion, system/light/dark modes, all links, and portal authentication. For review integration use the Firebase Functions emulator and Firestore or a configured preview deployment. Confirm contact and portal routes; no production deployment is implied by a Git commit. Review policy and service terms are not substitutes for a signed agreement.
