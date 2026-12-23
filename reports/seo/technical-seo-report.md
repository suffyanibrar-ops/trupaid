# Technical SEO report

Generated 2026-12-23
Live crawl of 70 URLs at http://localhost:3000

## Crawlability & indexability

| Check | Result |
| --- | --- |
| Pages returning 200 | 70 |
| Pages returning a non-200 status | 0 |
| Pages with exactly one H1 | 70 / 70 |
| Canonical mismatches | 0 |
| Missing title / description / og:image | 0 |
| Robots directive conflicts | 0 |
| JSON-LD parse errors | 0 |
| Broken internal links | 0 |
| Redirects checked (status + destination + chain) | 46 |
| Sitemap issues | 0 |
| robots.txt policy issues | 0 |

This deployment is a preview: page-level noindex is expected, robots.txt disallows crawling, and production indexability must be checked against the production deployment.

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

| Source | Status | Destination | Landing status | Chain |
| --- | --- | --- | --- | --- |
| `/solutions` | 308 | `/services` | 200 | no |
| `/medical-billing-services` | 308 | `/services/medical-billing-rcm` | 200 | no |
| `/credentialing-provider-enrollment` | 308 | `/services/credentialing-enrollment` | 200 | no |
| `/medical-coding` | 308 | `/services/medical-coding` | 200 | no |
| `/charge-payment-posting` | 308 | `/services/charge-payment-posting` | 200 | no |
| `/a-r-follow-up` | 308 | `/services/ar-follow-up` | 200 | no |
| `/financial-reporting` | 308 | `/services/financial-reporting` | 200 | no |
| `/help-center` | 308 | `/faq` | 200 | no |
| `/blog-detail` | 308 | `/blog` | 200 | no |
| `/terms-and-conditions` | 308 | `/terms-of-service` | 200 | no |
| `/solution` | 308 | `/services` | 200 | no |
| `/services-page` | 308 | `/services` | 200 | no |
| `/free-audit` | 308 | `/request-billing-review` | 200 | no |
| `/free-revenue-audit` | 308 | `/request-billing-review` | 200 | no |
| `/our-process` | 308 | `/how-it-works` | 200 | no |
| `/technology` | 308 | `/integrations` | 200 | no |
| `/technology-ehr-compatibility` | 308 | `/integrations` | 200 | no |
| `/results` | 308 | `/case-studies` | 200 | no |
| `/patient-help-center` | 308 | `/patient-helpdesk` | 200 | no |
| `/patient-support` | 308 | `/patient-helpdesk` | 200 | no |
| `/request-a-billing-review` | 308 | `/request-billing-review` | 200 | no |
| `/request-a-consultation` | 308 | `/request-consultation` | 200 | no |
| `/specialties/cardiology-medical-billing` | 308 | `/specialties/cardiology` | 200 | no |
| `/specialties/orthopedic-medical-billing` | 308 | `/specialties/orthopedics` | 200 | no |
| `/specialties/orthopedics-medical-billing` | 308 | `/specialties/orthopedics` | 200 | no |
| `/specialties/mental-health-medical-billing` | 308 | `/specialties/mental-health` | 200 | no |
| `/specialties/behavioral-health-medical-billing` | 308 | `/specialties/behavioral-health` | 200 | no |
| `/specialties/physical-therapy-medical-billing` | 308 | `/specialties/physical-therapy` | 200 | no |
| `/specialties/podiatry-medical-billing` | 308 | `/specialties/podiatry` | 200 | no |
| `/specialties/neurology-medical-billing` | 308 | `/specialties/neurology` | 200 | no |
| `/specialties/dermatology-medical-billing` | 308 | `/specialties/dermatology` | 200 | no |
| `/specialties/gastroenterology-medical-billing` | 308 | `/specialties/gastroenterology` | 200 | no |
| `/specialties/pain-management-medical-billing` | 308 | `/specialties/pain-management` | 200 | no |
| `/specialties/primary-care-medical-billing` | 308 | `/specialties/primary-care` | 200 | no |
| `/specialties/internal-medicine-medical-billing` | 308 | `/specialties/internal-medicine` | 200 | no |
| `/specialties/urgent-care-medical-billing` | 308 | `/specialties/urgent-care` | 200 | no |
| `/specialties/occupational-therapy-medical-billing` | 308 | `/specialties/occupational-therapy` | 200 | no |
| `/specialties/oncology-medical-billing` | 308 | `/specialties/oncology` | 200 | no |
| `/specialties/urology-medical-billing` | 308 | `/specialties/urology` | 200 | no |
| `/specialties/ophthalmology-medical-billing` | 308 | `/specialties/ophthalmology` | 200 | no |
| `/specialties/ent-medical-billing` | 308 | `/specialties/otolaryngology-ent` | 200 | no |
| `/specialties/obgyn-medical-billing` | 308 | `/specialties/obstetrics-gynecology` | 200 | no |
| `/specialties/endocrinology-medical-billing` | 308 | `/specialties/endocrinology` | 200 | no |
| `/specialties/pulmonology-medical-billing` | 308 | `/specialties/pulmonology` | 200 | no |
| `/specialties/general-surgery-medical-billing` | 308 | `/specialties/general-surgery` | 200 | no |
| `/specialties/telehealth-medical-billing` | 308 | `/specialties/telehealth` | 200 | no |

## Security headers (configured in next.config.ts)

`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
The development preview intentionally removes X-Frame-Options and relaxes frame-ancestors only to allow Arena preview embedding. `Permissions-Policy` (camera, microphone, geolocation disabled),
`Strict-Transport-Security: max-age=63072000; includeSubDomains`. `poweredByHeader` is disabled.

## Sitemap and robots

- `/sitemap.xml` is generated from the content libraries; only canonical, indexable, 200-status URLs
  are listed. Fragment URLs (`#anchor`) were removed from the sitemap in this pass.
- `<lastmod>` uses the static-copy revision date or each CMS article's stored `updatedAt`, never the request timestamp.
- `/robots.txt` follows the production policy (public access, private paths excluded, sitemap + host, configured AI crawlers); preview deployments explicitly disallow crawling and send noindex headers.

## Issues found in this pass

- No critical technical SEO findings.
- No warnings.
