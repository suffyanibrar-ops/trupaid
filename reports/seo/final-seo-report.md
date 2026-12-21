# Final SEO, GEO & AEO implementation report

Date: 2026-02-14 · Site: https://trupaidbilling.com · Market: United States

Everything below was implemented in the repository and verified against a running production build.
Nothing was submitted to Google or Bing (no account access) and no ranking or AI-citation outcome is claimed.

---

## A. Audits

| | Before | After |
| --- | --- | --- |
| Registry pages / indexable | 75 registry rows incl. 7 phantom fragment "pages" | **69 pages / 68 indexable** |
| Live crawl (HTML only, no JS) | not measured | **70 URLs, 69 × HTTP 200** (`/admin` 200 private) |
| Duplicate titles | not measured | **0** |
| Duplicate meta descriptions | not measured | **0** |
| Primary-keyword conflicts | not measured | **0** |
| Pages with exactly one H1 | not measured | **70 / 70** |
| Canonical mismatches | not measured | **0** |
| JSON-LD parse errors | n/a | **0** |
| Broken internal links | not measured | **0** |
| Orphan indexable pages | not measured | **0** |
| Redirect chains / wrong destinations | not measured | **0** (47 rules checked) |
| FAQPage schema scope | site-wide (invalid) | **36 pages** — only where the Q&A is visible |
| Sitemap | 68 URLs incl. fragments, `lastmod = now` | **68 URLs, no fragments, stable `lastmod`** |

Full detail: `initial-seo-audit.md`, `technical-seo-report.md`.

## B. Keyword research and ownership

- **71 keyword rows** in `keyword-research.csv` across commercial, service-specific, problem-based,
  specialty, informational and brand clusters.
- **No search volume, difficulty or traffic figure is published anywhere** — no paid SEO platform was
  available, and the columns say so explicitly rather than inventing numbers.
- **Every service now owns one primary keyword in the content model** (`primaryKeyword` on each of the
  11 services) and `scripts/lib/seo-registry.ts` maps one query to one URL.
- `keyword-to-url-map.csv` (69 rows) and `search-intent-map.md` (grouped by intent and funnel stage).
- **0 conflicts** — the audit fails the build if two indexable pages claim the same primary keyword.

## C. Competitor research

`competitor-analysis.md` — based on live SERP inspection for two commercial queries. Ten businesses
observed. Findings: pricing and performance claims are common and usually caveated; comparison and
buyer-guide content ranks; terminology depth matters. Our differences are factual: we publish the
measurement method instead of statistics we cannot verify, and we publish no rate. The report lists
opportunities and explicitly does not claim superiority.

## D. Architecture

`architecture.md` — final URL tree plus the reasoning for four suggested URLs that were **mapped rather
than duplicated** (claims-submission, revenue-cycle-management, glossary, billing-faq). No city, state or
"best billing company" pages exist.

## E. On-page and technical implementation

| Area | Change |
| --- | --- |
| Metadata | One `buildMetadata()` helper: unique title/description, self-referencing canonical, OG + Twitter card with 1200×630 image, `robots` directives explicit (`max-image-preview: large`) |
| Titles/descriptions | Rewritten for service, specialty and FAQ hub to match intent; all unique |
| Headings | One H1 per page (verified 70/70); H2/H3 hierarchy per template |
| Structured data | Single `@id`-linked graph: Organization, WebSite, ProfessionalService; per page Service, WebPage/AboutPage/ContactPage/CollectionPage, BreadcrumbList, FAQPage (visible only), BlogPosting, ItemList |
| Policy compliance | No `aggregateRating`, no `review`, no awards, no invented `sameAs`, no prices; `MedicalBusiness` replaced; global FAQPage removed |
| Sitemap | Canonical-only URLs, no fragments, `lastmod` from content dates, homepage URL matches canonical |
| robots.txt | Public allow; `/admin` + `/api/` disallow; `Host`; `Sitemap`; explicit AI-crawler policy; comment explaining why `/thank-you` is crawlable-but-noindex |
| Redirects | 47 rules retained; verified 308 → 200, one hop, no loops, nothing sent to the homepage |
| Security headers | HSTS, X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy; `X-Powered-By` removed |
| Internal linking | Navigation/footer/contextual/HTML sitemap; automated broken-link and orphan tests |
| Images | Local optimised JPEGs, descriptive alt on content images, `alt=""` + `aria-hidden` on the decorative logo, explicit dimensions, lazy below the fold |
| Rendering | All primary content server-rendered; crawl with JS disabled found the copy on every page |

## F. GEO (generative engine optimization)

- One unambiguous entity graph with `@id` references; organisation, website and local business tied together.
- Defined positioning statement from `business-facts.ts`; identical naming everywhere.
- 31 self-contained, direct-answer questions in `src/lib/faq.ts`, each owned by exactly one URL.
- Source transparency: `/guides` cites CMS NCCI, HHS HIPAA, CMS Medicare and CAQH; `/security` cites HHS HIPAA; guides carry an explicit "not advice" note.
- `robots.txt` explicitly permits 11 AI/answer-engine crawlers (documented business decision, reversible in one line).
- Baseline measurement framework in `geo-visibility-baseline.md` (12 queries) — **not measured here**, no platform access.
- `llms.txt` deliberately not created: no adopted standard and no documented platform support.

## G. AEO

| Stage | Questions in inventory | Rendered on `/faq` |
| --- | --- | --- |
| awareness | 8 | 8 |
| problem | 6 | 6 |
| solution | 6 | 5 |
| vendor | 5 | 1 |
| implementation | 3 | 0 |
| operations | 3 | 2 |

31 questions in total (22 rendered on `/faq` grouped by stage, the rest owned by the service, specialty, pricing, security and switching pages where they are answered). The questions rendered on a page are the only FAQPage markup on that page.
Service and specialty pages each carry their own visible FAQ + matching markup. No question is answered
on two URLs.

## H. Testing and acceptance

| Test | Result |
| --- | --- |
| `npx next typegen` | passed |
| `tsc --noEmit` | passed |
| `eslint .` | 0 errors |
| `npm run build` | passed |
| `build_and_start` healthcheck | passed (`status: healthy`) |
| `npm run content:test` | 16 passed, 1 warning, 0 failed (unchanged) |
| `npm run seo:audit` | 0 critical, 0 warnings |
| `npx tsx scripts/seo-audit.ts --live=… --test` | **0 critical, 0 warnings** (70 pages, 47 redirects) |
| Live crawl checks | status, title, description, canonical, robots, H1 count, JSON-LD parse, images, internal links, orphans |
| Route smoke test | all sampled routes 200 |
| Schema validation | parse + required properties + policy assertions per type |

**Not done here:** Lighthouse/Core Web Vitals measurement, axe accessibility scan, Playwright browser
tests, Schema.org Validator / Rich Results Test calls, and any Google/Bing console submission. All are
listed as owner actions with exact steps rather than reported as complete.

## I. Files

**New:** `src/lib/seo.ts`, `src/lib/faq.ts`, `scripts/seo-audit.ts`, `scripts/lib/seo-registry.ts`,
`scripts/indexnow.mjs`, 22 files in `reports/seo/`.

**Modified:** `src/app/layout.tsx` (entity graph, no global FAQPage), `src/app/sitemap.ts`,
`src/app/robots.ts`, `next.config.ts` (security headers), `src/lib/content.ts` (service `primaryKeyword`),
`src/app/services/[slug]/page.tsx`, `src/app/specialties/[slug]/page.tsx`, `src/app/blog/[slug]/page.tsx`,
`src/app/faq/page.tsx` (AEO hub + schema), `src/app/services/page.tsx`, `src/app/specialties/page.tsx`,
`src/app/about/page.tsx`, `src/app/contact/page.tsx`, `src/app/guides/page.tsx`, `src/app/security/page.tsx`,
`package.json` (six SEO scripts), `.github/workflows/content-regression.yml`.

**Dependencies added:** none.

## J. Remaining blockers and owner actions

1. **Google Search Console / Bing Webmaster** — not connected. Steps in `search-platform-status.md`.
2. **Verified performance statistics and pricing** — unavailable; the biggest SEO gap versus competitors
   who publish both. Needed: measured figures with method + period, and an approved rate.
3. **Testimonials and case studies** — none approved for publication.
4. **Contact consistency** — confirm canonical email, secondary phone, current office address; remove the
   obsolete San Francisco address.
5. **Real reviews / Google Business Profile** — owner action; do not create a virtual-office profile.
6. **Apex vs www, HTTPS enforcement** — hosting/DNS setting.
7. **Lighthouse, axe, Rich Results Test, and the GEO baseline rows** — must be run in an environment with
   a browser and platform access.

## K. Recommended 90-day roadmap

**Days 1–14** — Deploy; connect Search Console + Bing; submit the sitemap; run URL Inspection on the ten
highest-value URLs; request indexing after the first crawl; record Lighthouse mobile baselines.
**Days 15–30** — Run the GEO baseline rows; fix anything Google reports as duplicate; confirm NAP data and
claim the Business Profile; request two client reviews through a legitimate post-engagement process.
**Days 31–60** — Publish three articles against the pillars in `content-uniqueness-report.md` (denial
prevention, A/R recovery, credentialing timeline), each linked to services; strengthen the two thinnest
specialty pages with specialty-specific workflows; add verified statistics to `/case-studies`.
**Days 61–90** — Begin outreach on the four priority assets (glossary, checklist, calculator, measurement
framework); re-run the SEO baseline and compare; review index coverage and Core Web Vitals field data;
decide whether to document pricing bands.
