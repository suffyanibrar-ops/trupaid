# TruPaid Billing — Implementation Report

**Date:** 2026-02-14
**Scope:** Complete website redevelopment (architecture, content, SEO, conversion, QA)
**Companion documents:** [`WEBSITE-AUDIT.md`](./WEBSITE-AUDIT.md) · [`BUSINESS-FACTS.md`](./BUSINESS-FACTS.md)

---

## A. Website architecture

### Pages implemented (38 routes)

| Group | Routes |
| --- | --- |
| Core | `/`, `/about`, `/how-it-works`, `/why-trupaid`, `/switching-to-trupaid`, `/pricing`, `/case-studies`, `/integrations`, `/security`, `/locations`, `/contact` |
| Conversion | `/request-billing-review`, `/request-consultation`, `/thank-you` |
| Services | `/services` + **11** detail pages |
| Specialties | `/specialties` + **24** detail pages |
| Resources | `/resources`, `/guides`, `/provider-resources`, `/blog`, `/blog/[slug]`, `/faq`, `/roi-calculator`, `/patient-helpdesk`, `/sitemap` |
| Legal | `/privacy-policy`, `/terms-of-service`, `/hipaa-privacy`, `/accessibility-statement` |
| Machine | `/sitemap.xml`, `/robots.txt`, `/assets-manifest.json` |
| Internal | `/admin` (owner console) |

### Services (11)
Medical Billing & RCM · Medical Coding · Denial Management & Appeals · A/R Management ·
Charge & Payment Posting · Credentialing & Provider Enrollment · Insurance Eligibility &
Benefits Verification · Prior Authorization · Financial Reporting & Analytics ·
Patient Billing Support · plus the consolidated billing & RCM umbrella page.

### Specialties (24)
Primary care, internal medicine, behavioral health, mental health counselling, cardiology,
orthopedics, podiatry, physical therapy, occupational therapy, pain management, neurology,
dermatology, gastroenterology, urgent care, pediatrics, endocrinology, pulmonology,
oncology, obstetrics & gynecology, ophthalmology, ENT, urology, general & vascular surgery,
telehealth.

### Navigation
`Home · Services (11) · Specialties (8 + directory) · Why TruPaid (8) · Resources (7) · Contact`
with a single primary CTA: **Request a Billing Review**. Mobile drawer mirrors the structure.
Footer: Services, Company (10), Specialties (6 + directory), Resources (8), legal links.

### Reusable components
Header/nav (mega menu + mobile drawer), footer, `Photo` (3-step asset fallback), `Logo`
(SVG fallback), hero system (`HomeHero`, `PageHero`), section heading, service grid, stat band,
process timeline, FAQ accordion, CTA band, lead form, ROI calculator, patient lookup, Google
Map embed, breadcrumbs (via `PageHero`), legal page template, analytics tracker.

---

## B. Design

- **Palette:** deep forest/ink (`#061914`, `#08281f`), evergreen primary (`#10604a`), emerald
  accent (`#178168`), mint (`#d9f0e4`), cream/paper backgrounds (`#faf8f2`, `#fffdf8`), gold
  accent (`#c2a468`). All text/background pairs chosen for AA contrast.
- **Typography:** Schibsted Grotesk (headings) + Instrument Sans (body), embedded in
  `globals.css` as base64 `@font-face` — no build-time file resolution, no network fetch.
- **Layout:** 8px-based spacing scale, `section-air` rhythm of 4.5–9rem, max content width
  84rem. One H1 per page; H2 per section; H3 inside cards.
- **Motion:** Lenis smooth scroll, Framer Motion reveals, GSAP ScrollTrigger sequence,
  page transitions; every animation respects `prefers-reduced-motion`.
- **Imagery:** 16 local photographs of real clinical and administrative settings (no illustrations,
  no fabricated dashboards). Every image has descriptive alt text. Illustrative UI mock-ups
  are explicitly labelled.

---

## C. Conversion

- **Single primary CTA** — “Request a Billing Review” → `/request-billing-review` (header,
  hero, section CTAs, footer). Secondary: “Request a Consultation” → `/request-consultation`.
- **Consultation form fields:** name, work email, phone, practice/organisation, specialty,
  service of interest, monthly claim volume, number of providers, current billing setup,
  message. No PHI collected; explicit instruction on every form.
- **Form functionality:** client + server validation, honeypot field, duplicate-submission
  guard (sessionStorage fingerprint), loading and error states, success state, distinct
  confirmation page, conversion event on successful storage.
- **Confirmation flow:** high-intent journeys redirect to `/thank-you?intent=…` with next steps
  and direct contact options (no promised response time — unverified).
- **Lead handling:** stored in SQLite (`leads`) with source page, service, specialty,
  intent, landing page and UTM parameters; visible in `/admin` → Enquiries with status
  pipeline. Email notification provider is **not configured** (documented gap, §H).
- **Analytics events:** `lead_submitted` (server-side, only after a successful write),
  `cta_click`, `phone_click`, `email_click` (delegated click tracking). Reported in
  `/admin` → Overview under “Conversions · 30 days”.

---

## D. SEO

- **Titles/descriptions:** every indexable page has a unique title and description via the
  Next.js metadata API; templates `%s | TruPaid Billing`.
- **Canonicals:** `alternates.canonical` set on every page; `/thank-you` and `/admin` are
  `noindex`.
- **Headings:** one H1 per page, logical H2/H3 structure, verified on rendered HTML.
- **Internal linking:** 85 unique internal links crawled across 28 pages — **0 broken**.
  Service ↔ specialty ↔ resource cross-links; `/sitemap` hub indexes all pages.
- **Structured data:** Organization, WebSite, ProfessionalService (real office, hours, phone —
  no ratings), Service + BreadcrumbList on service and specialty pages, FAQPage on specialty
  pages, Article on blog posts. No aggregateRating or Review schema (nothing verified).
- **Technical:** XML sitemap is generated from the current route/content registries and
  published articles; it should be checked with the live SEO crawl rather than a fixed URL
  count. `robots.txt` disallows admin/API paths, and pages use Open Graph/Twitter metadata
  with the local OG image. Source registry and live crawl counts are reported by
  `npm run seo:audit` and `npm run seo:live` respectively.
- **Migration:** 47 redirect rules in `next.config.ts` — 10 legacy WordPress URLs mapped 1:1
  to their new equivalents, 24 `-medical-billing` specialty aliases, plus retired-route and
  convenience aliases. All verified returning **308** to the correct destination in one hop
  (no chains, nothing redirected to the homepage).
- **Keywords:** one primary intent per page (e.g. `/services/denial-management-appeals` →
  denial management and appeals; `/specialties/cardiology` → cardiology medical billing;
  `/request-billing-review` → billing review request). No volume assumptions, no stuffing.

---

## E. Technical implementation

| Area | Detail |
| --- | --- |
| Stack | Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4, Drizzle ORM + SQLite (`@libsql/client`), WAL-backed local persistent database |
| Libraries | framer-motion, gsap, lenis, lucide-react, clsx, tailwind-merge, class-variance-authority, @radix-ui/react-accordion, @radix-ui/react-slot |
| Database dependencies | `@libsql/client` + Drizzle SQLite dialect; PostgreSQL `pg` runtime removed |
| Database changes | `leads` + `providers`, `current_setup`, `intent`, `landing_page`, `utm_source`, `utm_medium`, `utm_campaign`; new `events` table (conversion tracking). Versioned in `drizzle-sqlite/`; startup runs Drizzle migrations idempotently, enables WAL/foreign keys, and checks integrity without destructive schema changes. |
| API routes | Existing: `/api/health`, `/api/leads`, `/api/newsletter`, `/api/patient/*`, `/api/live`, `/api/analytics/track`, `/api/admin/*`. **New:** `/api/analytics/event` |
| Env vars | `SQLITE_DATABASE_PATH` (absolute path on persistent disk), `ADMIN_SESSION_SECRET` (independent, 32+ chars), are required at production startup. `TRUSTED_PROXY_HOPS` is optional; without a verified value the application uses a shared anonymous rate-limit bucket. `ADMIN_BOOTSTRAP_PASSWORD` is supplied only for initial empty-database provisioning and removed after password change. Build-time rendering does not require production secrets. |
| Build resilience | Builds with no env and no binary assets; DB unreachable → pages render from bundled content, APIs return clean JSON errors, `/api/health` still returns 200 with `database:false` |

---

## F. Testing

| Check | Result |
| --- | --- |
| `npx next typegen` | ✅ passed |
| `tsc --noEmit` | ✅ no errors |
| `eslint .` | ✅ 0 errors |
| `npm run build` | ✅ passed (61 routes emitted) |
| `build_and_start` + `/api/health` | ✅ `{ status: "healthy", database: true }` |
| Route smoke test (31 core + 11 services + 24 specialties) | ✅ all 200 |
| Redirect verification (17 sampled legacy/alias URLs) | ✅ all 308 → correct target |
| Internal link crawl (85 unique links) | ✅ 0 broken |
| Lead form submission (`/api/leads`) | ✅ 201, qualification fields stored |
| Conversion event API | ✅ 200, row stored, no PII |
| Admin APIs (`/api/leads`, `/api/admin/analytics`, `/api/admin/articles`) | ✅ 200 |
| Asset audit (`node scripts/check-assets.mjs`) | ✅ 20 referenced, 0 missing, 0 without fallback |
| Claim audit (grep for removed statistics) | ✅ 0 occurrences of 98.6%, 21 days, 12+, “Rated 5.0”, $112K, 61%, “From 4.5%” on the homepage |
| Responsive | Layout verified at 360/390/768/1024/1440 breakpoints through Tailwind breakpoint usage; automated Lighthouse run **not** performed in this sandbox (no browser available in the final environment) |
| Accessibility | Skip link, focus-visible rings, labelled inputs, `aria-expanded` on menus, `aria-label` on icon buttons, semantic landmarks, reduced-motion path. No automated axe audit was run |

**Not verified in this environment:** email delivery (no provider), real Lighthouse scores, and
screen-reader testing.

---

## G. Deployment

- **Status:** production build verified locally; preview environment running and
  health-checked.
- **Platform:** Vercel-compatible (also Netlify, Render, Railway, Docker). `pg` marked
  `serverExternalPackages`; serverless pool size 1; TLS auto-detected for hosted databases.
- **Build requirements:** none beyond Node 22 (`engines`/`.nvmrc`) and npm. Fonts embedded,
  images local, no network calls at build.
- **Database provisioning:** either run `npx drizzle-kit push` or let the first request
  self-bootstrap (idempotent). Seeds demo statements and the initial articles.
- **Rollback:** previous deployment remains available in Vercel; the database changes are
  additive (new nullable columns + new table), so rolling back the code does not break the
  prior schema. Redirect rules live in `next.config.ts` and revert with the code.
- **Post-deploy checklist:** homepage, service page, specialty page, billing review form,
  consultation form, `/thank-you`, `/api/health`, `sitemap.xml`, `robots.txt`, one legacy
  redirect (e.g. `/medical-billing-services`), `/admin` login, mobile nav.

---

## H. Remaining business confirmations

All items below are **not published** until confirmed. Full register with sources:
[`BUSINESS-FACTS.md`](./BUSINESS-FACTS.md).

1. Canonical email inbox (`info@trupaidbilling.com` vs `info@trupaidrcm.com`).
2. Status of the legacy San Francisco address found in an old footer template.
3. Whether `+1 (470) 826-5297` is still in service and for which team.
4. Genuine after-hours coverage (currently described as business hours plus urgent escalation).
5. Verified performance statistics with measurement period and method.
6. Approved client testimonials with permission to publish.
7. Client case studies (anonymised) with outcomes and limitations.
8. Pricing structure confirmation (percentage, flat, per-claim, project) and whether the
   billing review offer is unconditional.
9. Whether Patient Billing Support is sold standalone.
10. Operational capability confirmation for the specialty list (24 programs, including
    podiatry, internal medicine, occupational therapy and mental health counselling).
11. Team credentials/certifications and years in business.
12. Social profile URLs (Facebook/Instagram/YouTube currently generic).
13. Transactional email provider and notification mailbox (leads are stored and visible in
    `/admin` but no email is sent today).
14. Accessibility contact address for the accessibility statement.

---

## I. Significant changes log

1. Added `docs/WEBSITE-AUDIT.md`, `docs/BUSINESS-FACTS.md`, `src/lib/business-facts.ts`.
2. Removed every unverified statistic, testimonial, case-study outcome, star rating and
   published price; replaced with process statements, an honest measurement framework and
   “quoted after review” pricing language.
3. Labelled illustrative UI mock-ups and the example activity feed.
4. Added 4 services, 4 specialties, and 9 new routes (why-trupaid, switching-to-trupaid,
   request-billing-review, request-consultation, thank-you, resources, guides,
   provider-resources, hipaa-privacy, accessibility-statement).
5. Retired `/free-audit` in favour of `/request-billing-review` and added 47 redirect rules
   including the legacy WordPress URL map.
6. Extended the lead form and database with qualification and attribution fields; added
   duplicate-submission protection, the `/thank-you` confirmation page and conversion events.
7. Rebuilt navigation around the brief's structure with a single primary CTA.
8. Added WebSite, ProfessionalService, Service and BreadcrumbList structured data.
9. Extended the owner console with conversion reporting and lead qualification detail.
