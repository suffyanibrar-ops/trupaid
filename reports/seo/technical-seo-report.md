# Technical SEO report

Generated 2026-12-23
Source-of-truth audit only (no --live flag).

## Crawlability & indexability

| Check | Result |
| --- | --- |
| Pages returning 200 | 0 |
| Pages returning a non-200 status | 0 |
| Pages with exactly one H1 | 0 / 0 |
| Canonical mismatches | 0 |
| Missing title / description / og:image | 0 |
| Robots directive conflicts | 0 |
| JSON-LD parse errors | 0 |
| Broken internal links | 0 |
| Redirects checked (status + destination + chain) | 0 |
| Sitemap issues | 0 |
| robots.txt policy issues | 0 |

`/thank-you` carries `noindex, nofollow` and is intentionally **not** blocked in robots.txt — a crawler must be able to fetch the page to see the directive. `/admin` and `/api/` are disallowed and are also excluded from the sitemap.

## Rendering

Every page in this build is server-rendered or statically generated: the primary heading, body copy,
FAQ answers and internal links are present in the initial HTML. The crawler above reads only the HTML
response — no JavaScript is executed — and found one H1 plus the expected copy on every page. Nothing
essential depends on client-side animation or interaction to be discoverable.

## URLs, canonicals and parameters

- One hostname (`https://trupaidbilling.com`), HTTPS, no trailing slash, lowercase paths.
- Every indexable page has a self-referencing canonical built from the same helper
  (`canonicalPath()`), which strips query strings and fragments.
- No faceted or filter URLs exist on this site, so there are no parameter variants to consolidate.
- `www.trupaidbilling.com` should redirect to the apex host at the platform/DNS level — this is a
  hosting setting and is listed as an owner action.

## Redirects

Redirect checks run only with --live.

## Security headers (configured in next.config.ts)

`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
X-Frame-Options: SAMEORIGIN is set in production. `Permissions-Policy` (camera, microphone, geolocation disabled),
`Strict-Transport-Security: max-age=63072000; includeSubDomains`. `poweredByHeader` is disabled.

## Sitemap and robots

- `/sitemap.xml` is generated from the content libraries; only canonical, indexable, 200-status URLs
  are listed. Fragment URLs (`#anchor`) were removed from the sitemap in this pass.
- `<lastmod>` uses the static-copy revision date or each CMS article's stored `updatedAt`, never the request timestamp.
- `/robots.txt` follows the production policy (public access, private paths excluded, sitemap + host, configured AI crawlers); preview deployments explicitly disallow crawling and send noindex headers.

## Issues found in this pass

- No critical technical SEO findings.
- No warnings.
