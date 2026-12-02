# B⁴ by VIXARYN — public site

Static public pages, shared responsive theme, no dependency install. Public site only; client platform is separate. Existing portal hostname: https://portal.bossbooker.com/ (confirm production DNS and login before release). Existing public contact: (602) 842-2772 and help@bossbooker.com; replace when owner confirms new domain. Pricing deliberately omitted pending approved matrix. The typographic B⁴ mark is a temporary implementation pending final vector asset.

## Deploy reviews (Cloudflare Pages)
1. Create a D1 database for public reviews; apply migrations/0001_reviews.sql to it. Bind it as B4_REVIEWS in Pages project settings (preview and production separately).
2. Configure a strong secret REVIEW_RATE_SECRET in Pages settings. Do not commit it. Deploy with Pages Functions enabled. If using a static host, review API is unavailable; email fallback remains explicit.
3. Test POST /api/reviews from the site, confirm 201 pending and confirm GET /api/reviews excludes pending submissions. Test invalid origin, bad rating, missing consent and rate limit. Verify moderation for both favorable and unfavorable reviews, withhold only for authenticity/privacy/spam/relevance. Admin moderation currently uses authorized D1 console, not public JS: inspect pending records, verify privately, then run parameterized UPDATE reviews SET status='published', published_at=? WHERE id=? AND status='pending'. Withhold with status='withheld' and document reason privately. Never expose email in public results.
4. Review privacy language, retention/access processes and moderation policy with owner before production. Add managed bot protection as appropriate.

## Security
The previous browser-only dashboard is retired; old browser analytics credential removed from the active script. Treat any previously committed credentials as compromised and rotate/revoke them outside this repository. No public page loads the old browser-local lead capture or analytics scripts. Check hosting config and old cached assets. Historical commits still contain old code. Do not use old admin access as real authentication.

## Check before publishing
Serve root using a static HTTP server for visual checks; test 320px through desktop, keyboard, reduced motion, system/light/dark modes, all links, and portal authentication. For review integration use Cloudflare Pages local development with D1 and secret or preview deployment. Confirm contact and portal routes; no production deployment is implied by a Git commit. Review policy and service terms are not substitutes for a signed agreement.
