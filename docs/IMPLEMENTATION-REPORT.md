# TruPaid Billing — Implementation Report

**Updated:** 2026-12-21
**Scope:** Current implementation status across website, SQLite persistence, admin, SEO, conversion and QA.
**Branch/deployment status:** This describes the feature branch. SQLite changes remain in open PR #6 and no Hostinger production deployment or disk persistence has been verified.
**Companion documents:** [`WEBSITE-AUDIT.md`](./WEBSITE-AUDIT.md) · [`BUSINESS-FACTS.md`](./BUSINESS-FACTS.md)

---

## A. Website architecture

### Routes in the current registry (69 total)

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
- **Imagery:** local photographs plus clearly labelled illustrative dashboard/process visuals. AI-generated before/after workflow scenes are labelled as illustrative—not TruPaid client photos or measured client outcomes. Every image has descriptive alt text; no fabricated business results are presented as real.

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
  pipeline. Email notification provider is **not configured** (documented gap, §I).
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
| API routes | Public health/readiness, leads, newsletter, patient, analytics, and live endpoints; protected admin session/password, lead management, analytics, and article CMS endpoints. See `src/app/api/` for the current route tree. |
| Env vars | `SQLITE_DATABASE_PATH` (absolute path on persistent disk), `ADMIN_SESSION_SECRET` (independent, 32+ chars), are required at production startup. `TRUSTED_PROXY_HOPS` is optional; without a verified value the application uses a shared anonymous rate-limit bucket. `ADMIN_BOOTSTRAP_PASSWORD` is supplied only for initial empty-database provisioning and removed after password change. Build-time rendering does not require production secrets. |
| Startup safety | Production startup validates the environment, requires `/var/lib/trupaid/trupaid.sqlite` in a pre-provisioned directory owned by non-root `deploy`, runs migrations and integrity checks, and fails closed if persistent storage is missing or unwritable. Build-time prerender uses isolated in-memory SQLite. |

---

## F. Admin console feature inventory

**Implemented and exercised:** single-admin login/logout; bootstrap account with required first-login password change; scrypt password hashing; HTTP-only signed sessions; password change that increments the auth generation and invalidates stale sessions; server-side logout revocation; first-party analytics overview; searchable/paginated enquiries with status update and delete; and article create/edit/draft/publish/unpublish/delete. The Settings tab currently contains password management only.

**Not implemented:** general site/brand/SEO configuration, CRUD for the `admin_settings` table (the schema table exists but has no active admin UI/API), multi-user/role/invitation management, password reset/recovery, CSV export, media upload, analytics export, or lead/article email notifications. These must not be represented as existing admin capabilities.

---

## G. Testing (reconciliation run)

A clean `npm ci` completed successfully. It reported four moderate findings across all dependencies; `npm audit --omit=dev` reported zero production vulnerabilities. On the current working tree:

| Check | Result |
| --- | --- |
| TypeScript and ESLint | ✅ `npm run typecheck`, `npm run lint` |
| Production build | ✅ `npm run build` |
| SQLite schema and migrations | ✅ `npx drizzle-kit check`; `npm run db:readiness:test` (11 tables, migration journal, FK and integrity checks) |
| SQLite end-to-end storage | ✅ `npm run db:sqlite:test` (fresh migration, admin bootstrap hash, lead/form CRUD and FK cascade, CMS lifecycle, analytics storage, password/session generation, backup verification, reopen and restore integrity) |
| Backup and restore CLIs | ✅ `npm run db:backup` + `npm run db:restore` on disposable file; subsequent `PRAGMA integrity_check` returned `ok` |
| Production environment guard | ✅ 18/18, including missing storage/backups, private permissions, symlink and legacy-path rejection |
| Security, session, SEO/content regressions | ✅ security 12/12, session 7/7, SEO regression 12/12, content 17/17 |
| Contrast and assets | ✅ 46/46 contrast pairs; 49 referenced assets, none missing locally or from manifest |
| Additional checks | ✅ specialty icons 4/4, article image validation 10/10, `git diff --check` |
| GitHub Actions | Quality job passed on the preceding feature-branch revision; live-smoke was still running at the time of this update. Check the PR run for final status. |

Browser-rendered review in this coding sandbox is not equivalent to automated browser checks. No live Hostinger request or production persistence test was performed. Email delivery remains unconfigured; screen-reader testing remains outstanding.

---

## H. Deployment

- **Status:** Hostinger deployment preparation on the open feature branch; no production deployment, DNS change or real persistence check has occurred.
- **Target:** Ubuntu 24.04 / Hostinger KVM 2, Node.js 22, systemd as non-root `deploy`, Nginx, local-only port 3000, SQLite at `/var/lib/trupaid/trupaid.sqlite`.
- **Data boundary:** DB, backups and secrets remain outside immutable release directories. Release rollback changes application code only and never restores or replaces the database.
- **Provisioning blocker:** VPS directory ownership/permissions, systemd/Nginx installation, firewall, secrets, existing data, off-host backups and restart persistence remain unverified. GitHub deploy secret names were not accessible for confirmation; configure the documented VPS secrets and production Environment approval before enabling deployment.
- **Migration/recovery:** versioned migrations and startup integrity checks are retained. Use [`DATABASE-OPERATIONS.md`](./DATABASE-OPERATIONS.md); maintain protected off-host backups and test restores.

---

## I. Remaining business confirmations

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

## J. Significant changes log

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
