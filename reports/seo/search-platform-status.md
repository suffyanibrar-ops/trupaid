# Search platform status

Date: 2026-02-14

| Platform | Status | Notes |
| --- | --- | --- |
| Google Search Console | **Not connected** | No credentials or property access in this environment. Nothing was submitted or verified. |
| Bing Webmaster Tools | **Not connected** | Same as above. |
| Google Analytics 4 | **Not connected** | First-party analytics already run (page views + conversion events) and are the current source of truth. |
| IndexNow | **Implemented, not submitted** | `scripts/indexnow.mjs` is ready; it needs `INDEXNOW_KEY`. No request was sent. |
| AI/answer-engine visibility | **Not measured** | Requires browser sessions on each platform (see `geo-visibility-baseline.md`). |

## What is already live and verifiable

- `/sitemap.xml` — 68 canonical, indexable URLs, no fragments, stable `lastmod`.
- `/robots.txt` — public content allowed, `/admin` and `/api/` disallowed, `Host` + `Sitemap` declared,
  AI crawlers explicitly allowed.
- Canonical tags on every indexable page (verified by crawl).
- Structured data validated by the audit (parse + required properties + policy).
- 47 redirect rules verified 308 → 200 with no chains.
- Security headers present.

## Manual steps to complete (owner)

### Google Search Console
1. Add a **Domain** property for `trupaidbilling.com` and verify by DNS TXT record.
2. Submit `https://trupaidbilling.com/sitemap.xml`.
3. Use URL Inspection on `/`, `/services`, `/services/medical-billing-rcm`, `/faq`, one specialty page and
   one article; confirm "URL is available to Google" and that the canonical matches.
4. Review *Pages* for excluded/duplicate statuses after indexing; compare with
   `reports/seo/seo-baseline.json`.
5. Check Core Web Vitals and Manual Actions sections.

### Bing Webmaster Tools
1. Verify the site (DNS or import from Search Console).
2. Submit the same sitemap.
3. Record IndexNow key in the hosting environment and run `npm run indexnow` after a content release.

### IndexNow (optional)
- Set `INDEXNOW_KEY` to 8–128 characters of `a-zA-Z0-9-`.
- Deploy once so `/<key>.txt` is served from `public/`.
- Run `INDEXNOW_KEY=… BASE_URL=https://trupaidbilling.com npm run indexnow`.
- Submit only changed public URLs (use `URLS="/services,/faq"` for a targeted push).

### Hosting/DNS
- Redirect `www.trupaidbilling.com` → apex, and ensure HTTPS is forced (HSTS header is already sent).
- Confirm no staging deployment is publicly indexed.

## Verification commands available to the owner

```bash
npm run seo:audit                          # offline: metadata, keywords, uniqueness, policy
npm run seo:test                           # same, exits 1 on critical findings (CI gate)
npm run seo:live                           # crawl a running server and validate everything
npm run seo:baseline                       # store a snapshot for regression comparison
INDEXNOW_KEY=… npm run indexnow            # submit changed URLs
```
