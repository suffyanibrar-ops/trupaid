# Initial SEO audit — before implementation

Date: 2026-02-14 · Site audited: 70 rendered URLs (live crawl, HTML only, no JS execution) + source registry of 69 routes

## What existed before this pass

| Area | State found | Verdict |
| --- | --- | --- |
| Framework / rendering | Next.js 16 App Router, React 19; static + dynamic server rendering; primary content in initial HTML | Good — kept |
| Metadata | Unique titles/descriptions on indexable pages; canonical on most pages; OG on the homepage only | Partial |
| Structured data | One `MedicalBusiness` + `WebSite` + `ProfessionalService` + **a site-wide FAQPage emitted from the layout** | Defective |
| Article schema | `Article` without `dateModified`, `mainEntityOfPage` or image array | Incomplete |
| Breadcrumbs | `BreadcrumbList` on service + specialty pages only | Incomplete |
| Sitemap | Fragment URLs (`/case-studies#slug`) included; `<lastmod>` set to `new Date()` on every request | Defective |
| robots.txt | `allow /`, `disallow /admin /api/`, no `host`, no AI-crawler policy, no comment on noindex vs crawl-block | Incomplete |
| Redirects | 47 legacy/alias rules, all 308 in one hop | Good — kept |
| Security headers | None configured | Missing |
| Keyword ownership | Implicit — nothing tied a page to a query | Missing |
| AEO | FAQ content existed in three separate pools with no ownership or stage model | Partial |
| GEO | No entity graph, no source citations, no question inventory | Missing |
| Local SEO | Address + phone published, but the business entity was described as `MedicalBusiness` with no `ProfessionalService`/opening hours | Partial |
| Internal linking | Strong (nav, footer, contextual, HTML sitemap); no orphan detection | Good, unmeasured |
| Measurement | First-party page views + conversion events | Good — kept |
| SEO tests | None | Missing |

## Problems, why they mattered, and what was done

### 1. FAQPage schema was emitted on every page from the layout
**Why it matters:** structured data must describe content visible on the page. A site-wide FAQPage with
questions that only appear on `/faq` is a policy violation and a manual-action risk.
**Changed:** removed from the layout. FAQPage is now emitted only on `/faq`, service pages and specialty
pages — precisely where those questions are rendered, with answers identical to the markup.
**Tested:** live crawl parses every JSON-LD block and compares page-level schema presence; the schema
report lists each page's emitted types. **Result:** 0 parse errors, FAQPage appears only alongside visible FAQ.

### 2. Business described as `MedicalBusiness` with no hours, no entity `@id`
**Why it matters:** ambiguous entities are harder for search engines and answer engines to reconcile.
**Changed:** one graph in `src/lib/seo.ts` — `Organization` (canonical identity, logo, contact, address) +
`WebSite` + `ProfessionalService` (LocalBusiness subtype) with the published West Hartford address, phone
and weekday hours; every page-level node references the organization by `@id`.
**Tested:** schema type inventory per page. **Result:** Organization + WebSite + ProfessionalService on
all 70 crawled pages; no `aggregateRating` or `review` anywhere.

### 3. Sitemap contained fragment URLs and request-time `lastmod`
**Why it matters:** `#anchor` entries are not distinct URLs; a `lastmod` that changes on every request is
ignored by crawlers.
**Changed:** fragment URLs removed; `<lastmod>` now derives from a content-date constant per content type
(articles carry their own date); the homepage entry matches its canonical form.
**Tested:** sitemap URL count, fragment count and per-URL canonical comparison. **Result:** 68 valid URLs, 0 fragments.

### 4. No security headers
**Changed:** HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`
and disabled `X-Powered-By` in `next.config.ts`. **Tested:** response headers. **Result:** all present.

### 5. No keyword ownership and no AEO question inventory
**Changed:** every service now carries a `primaryKeyword`; `scripts/lib/seo-registry.ts` maps one primary
query to one URL (plus secondary terms); `src/lib/faq.ts` holds 31 questions with one owning URL and a funnel stage.
**Tested:** duplicate title/description and keyword-conflict checks in `scripts/seo-audit.ts`.
**Result:** 0 duplicate titles, 0 duplicate descriptions, 0 keyword conflicts.

### 6. Guides were exposed as fragment "pages" in the audit
**Why it matters:** `/guides#topic` is a section of one page, not a rankable URL — treating it as a page
created phantom canonical mismatches and misleading inventory counts.
**Changed:** guide topics are secondary keywords on `/guides`; the registry no longer lists them as pages.

### 7. No SEO measurement or regression gate
**Changed:** `scripts/seo-audit.ts` (crawl, schema validation, redirect checks, link graph, orphan
detection, metadata/keyword checks, baseline comparison) with `seo:audit`, `seo:test`, `seo:baseline`,
`seo:live` scripts, wired into CI.
**Tested:** `npx tsx scripts/seo-audit.ts --live=… --test` → **0 critical findings**.
**Result:** reproducible gate; baseline stored in `reports/seo/seo-baseline.json`.

## Audit findings that were NOT changed (and why)

| Finding | Decision |
| --- | --- |
| Legacy WordPress URLs now 301/308 to new pages | Kept — verified 308, one hop, correct destination |
| Two published email addresses (`info@trupaidbilling.com`, `info@trupaidrcm.com`) | Kept as published; canonical is the sales inbox. Recorded for owner confirmation — not invented |
| Secondary phone `+1 (470) 826-5297` | Kept as published; flagged for confirmation |
| No testimonials / case-study outcomes | Intentionally absent — unverified. Explained on `/case-studies` |
| No published price | Intentionally absent — pricing depends on scope. Models are explained on `/pricing` |
| `www` vs apex host, trailing-slash behaviour | Platform/DNS setting, not code. Listed as owner action |
| Google Search Console / Bing / GA4 | Not connected in this environment. Manual steps documented in `search-platform-status.md` |
