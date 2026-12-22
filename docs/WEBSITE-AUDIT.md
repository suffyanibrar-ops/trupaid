# Phase 0 — Existing Website & Repository Audit

**Project:** TruPaid Billing website redevelopment
**Audit date:** 2026-02-14 (historical baseline; deployment architecture superseded by the SQLite migration recorded 2026-12-21)
**Auditor:** Senior full-stack / SEO / CRO review
**Sources inspected:** `https://trupaidbilling.com/` (live HTML, `page-sitemap.xml`, `sitemap_index.xml`),
the existing repository at project root, and previously published page content.

---

## 1. Existing repository — technology baseline

| Area | Finding | Decision |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19, Turbopack build | **Keep** |
| Language | TypeScript 5.9 (strict) | **Keep** |
| Package manager | npm (`package-lock.json` present) | **Keep** |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss`, design tokens in `globals.css` | **Keep**, extend tokens |
| Database | At the time of this audit: PostgreSQL via Drizzle ORM. Current code has since migrated to versioned local SQLite with `@libsql/client`; no patient statement table is present. | Historical recommendation superseded; see `DATABASE-OPERATIONS.md`. |
| Content | DB-backed `articles` CMS + typed content libraries in `src/lib` | **Keep**, add business-facts module |
| Auth | This historical audit observed a passcode session. Current code uses scrypt-hashed SQLite credentials, forced initial password change, generation-based session invalidation and signed cookies. | See current `SECURITY-OPERATIONS.md`. |
| API | `/api/health`, `/api/leads`, `/api/newsletter`, `/api/patient/lookup`, `/api/patient/pay`, `/api/live`, `/api/analytics/track`, `/api/admin/*` | **Keep**, extend for events |
| Email | None configured — lead notification is storage-only | **Documented gap** (see BUSINESS-FACTS.md) |
| Hosting | Vercel-compatible; also builds with no env (degraded mode) | **Keep** |
| Analyics | First-party, cookie-free page views + conversion event tracking | **Keep**, extend |
| Assets | All imagery, logo variants and OG image are local under `public/` | **Keep** |

This document preserves its 2026-02-14 inspection as historical context. Architecture has since changed: the app now uses SQLite. Refer to the Phase 2 migration reports and current database/security operations documentation for present-day status.

---

## 2. Existing live website — URL inventory

From `https://trupaidbilling.com/page-sitemap.xml`:

| # | Existing URL | Purpose | Action in new build |
| --- | --- | --- | --- |
| 1 | `/` | Homepage | Rebuilt (§ Homepage) |
| 2 | `/about/` | About / mission / values | Rebuilt → `/about` |
| 3 | `/solutions/` | Service index | **301 → `/services`** |
| 4 | `/medical-billing-services/` | Billing & RCM | **301 → `/services/medical-billing-rcm`** |
| 5 | `/credentialing-provider-enrollment/` | Credentialing | **301 → `/services/credentialing-enrollment`** |
| 6 | `/medical-coding/` | Coding | **301 → `/services/medical-coding`** |
| 7 | `/charge-payment-posting/` | Charge & payment posting | **301 → `/services/charge-payment-posting`** |
| 8 | `/a-r-follow-up/` | A/R follow-up | **301 → `/services/ar-follow-up`** |
| 9 | `/financial-reporting/` | Financial reporting | **301 → `/services/financial-reporting`** |
| 10 | `/patient-helpdesk/` | Patient billing help | Rebuilt → `/patient-helpdesk` |
| 11 | `/how-it-works/` | Process | Rebuilt → `/our-process` (alias `/how-it-works` retained) |
| 12 | `/help-center/` | FAQ | **301 → `/faq`** |
| 13 | `/blog-detail/` | Blog article template | **301 → `/blog`** |
| 14 | `/contact/` | Contact | Rebuilt → `/contact` |
| 15 | `/privacy-policy/` | Privacy | Rebuilt → `/privacy-policy` |
| 16 | `/terms-and-conditions/` | Terms | **301 → `/terms-of-service`** |

### Content inventory — what was kept, improved or removed

- **Kept (verified from the live site):** company description, mission/vision, five stated
  values (accuracy, transparency, efficiency, integrity, support), seven service descriptions,
  contact details, the 48–72 hour onboarding statement, EHR-agnostic position, payer list,
  patient FAQ themes, "no PHI through website forms" posture.
- **Improved:** heading hierarchy (one H1 per page), descriptive titles/descriptions, image
  alt text, internal linking, service→specialty cross-links, structured data.
- **Removed as unsupported (see §3):** invented performance statistics, four fabricated
  testimonials, four fabricated case studies with dollar outcomes, "12+ years" experience
  badge, "Rated 5.0" badge.

---

## 3. Issues found in the previous build (and how they are resolved)

### 3.1 Unsupported / fabricated claims — **critical**
The prior build published figures that were not supplied by the company:

| Claim | Where | Resolution |
| --- | --- | --- |
| "98.6% first-pass clean claim rate" | hero, stats, home, about, SEO description | Removed; replaced with process language |
| "21 days average A/R" | hero, stats, about | Removed |
| "12+ years RCM experience" | home image caption, about | Removed |
| "Rated 5.0 by practice leaders" | home, about, header | Removed |
| Four testimonials with names/initials | home, about | Removed from public pages; held for verification |
| Four case studies ($112K recovered, 61% denial reduction, etc.) | `/case-studies`, home | Replaced with measurement approach + illustrative examples labelled as such |
| "10,000+ practices", "HIPAA certified" style claims | — | Never published; HIPAA is stated as a business-associate posture |

### 3.2 Contact-detail inconsistency (present on the live site)
The live site shows two email addresses (`info@trupaidbilling.com` in the footer contact
block and `info@trupaidrcm.com` on the contact page), two phone numbers, and an older
San Francisco address in one footer template. **Resolution:** the new build uses a single
canonical source (`src/lib/business-facts.ts`) for every contact detail, and the conflict is
logged as an open business confirmation.

### 3.3 SEO issues
- No structured data beyond Organization/FAQ.
- Service and specialty pages had no `Service` or `BreadcrumbList` schema.
- No redirect map existed for the old WordPress URLs (indexed pages would 404).
- Sitemap omitted specialty/service detail pages in the earliest iteration.
- No `/thank-you` page, so form completion had no measurable conversion URL.

### 3.4 Conversion issues
- Two competing primary CTAs ("Get a free audit" vs "Get a quote").
- No dedicated consultation or billing-review landing page.
- Form collected no practice size or current billing setup, so leads could not be qualified.
- No documented next-step page, no conversion events, no phone/email click tracking.

### 3.5 Accessibility / performance
- No `prefers-reduced-motion` path on some animated blocks (partially present).
- Map loaded eagerly; now deferred until scrolled into view.
- Fonts were loaded from a network/CDN in an earlier iteration; now embedded in CSS.

---

## 4. Recommended architecture (implemented)

```
/                                  Homepage
/about                             About TruPaid
/our-process                       Our Process            (alias /how-it-works)
/why-trupaid                       Why Choose TruPaid
/switching-to-trupaid              Switching to TruPaid
/security                          Security & Compliance
/integrations                      Technology & EHR Compatibility
/case-studies                      Results & Case Studies  (honest, non-fabricated)
/services                          All services
/services/[slug]                   12 service pages
/specialties                       All specialties
/specialties/[slug]                All specialty pages
/pricing                           Pricing
/resources                         Resource hub
/guides                            Medical billing guides
/blog , /blog/[slug]               Insights (DB-backed CMS)
/faq                               FAQs (provider + patient)
/locations                         Locations + Google Map
/request-consultation              Consultation form
/request-billing-review            Billing review landing page + form
/thank-you                         Confirmation
/contact                           Contact
/patient-helpdesk                  Patient help center
/sitemap                           HTML sitemap
/privacy-policy /terms-of-service /accessibility-statement /hipaa-privacy
/admin                             Owner console (enquiries, traffic, articles)
```

---

## 5. Risks & mitigations

| Risk | Mitigation |
| --- | --- |
| Old indexed URLs 404 after launch | 301 map in `next.config.ts` (§2) |
| Duplicate content between `/how-it-works` and `/our-process` | Canonical points to `/our-process`; `/how-it-works` is a served alias |
| Publishing unverified marketing numbers | Central `business-facts.ts` + open-confirmation register |
| Form loses leads if DB is down | Validation + explicit error state; never reports false success |
| Health-check failure when DB is unreachable | `/api/health` returns 200 with `database: false` |
| PHI entering marketing forms | Explicit "no patient information" guidance + honeypot + storage review |

---

## 6. Preserved infrastructure
`src/db`, `/api/leads`, `/api/newsletter`, `/api/patient/*`, `/api/live`, `/api/analytics/track`,
`/admin` console, asset manifest + remote fallback system, embedded webfonts, zero-env build
support, and the Vercel-safe `pg` configuration were all retained.
