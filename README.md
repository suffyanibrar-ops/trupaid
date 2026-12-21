# TruPaid Billing — website + owner console

Production-ready marketing site and lightweight CMS for **TruPaid Billing**, a US medical
billing and revenue cycle management (RCM) company.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**,
**Drizzle ORM + PostgreSQL**, **Framer Motion**, **GSAP (ScrollTrigger)** and **Lenis**.

Everything the site needs is committed to this repository — fonts, images, logos and
icons are all local. There are no build-time network calls and no CDN dependencies,
so it deploys unchanged to Vercel, Netlify, Render, Railway, Docker or a VPS.

> **Zero build-time asset dependencies.** The webfonts are embedded in the stylesheet
> as data URIs, so `next build` never has to resolve a binary file. The build succeeds
> even if the repository is transferred as text files only.
>
> **Every image and logo has a public link.** See [`ASSETS.md`](./ASSETS.md) or
> `public/assets-manifest.json`. `<Photo>` tries the local file first, then the remote
> URL, then a branded gradient panel — so photography and branding survive a
> binary-less download.

**Requirements:** Node.js 20 or newer, and a PostgreSQL 14+ database (optional — the
site renders from bundled content when no database is configured).

---

## 1. Quick start (any platform)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env        # then set DATABASE_URL

# 3. Create the tables (idempotent — safe to re-run)
npx drizzle-kit push

# 4. Run
npm run dev                 # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

## 2. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Required in production | PostgreSQL connection URL used for enquiries, admin sessions, rate limits, CMS and analytics |
| `ADMIN_PASSCODE` | Required in production | Unique passcode of at least 16 characters for `/admin` |
| `ADMIN_SESSION_SECRET` | Required in production | Independent random secret of at least 32 characters used to sign expiring admin sessions |
| `TRUSTED_PROXY_HOPS` | Required in production | Integer 1–5 only when the ingress sanitizes/overwrites `X-Forwarded-For`; see `docs/SECURITY-OPERATIONS.md` |
| `ROBOTS_NOINDEX` | Optional; leave unset or `0` in production | Set to `1` only on staging/preview hosts to send `X-Robots-Tag: noindex`, disallow crawling, and add page-level noindex metadata |
| `INDEXNOW_KEY` | Optional; only for the manual IndexNow script | Key used by `npm run indexnow`; never needed to render or operate the website |
| `BASE_URL` | Optional; only for the manual IndexNow script | Overrides the site's canonical host for that script; leave unset for the production default |
| `URLS` | Optional; only for the manual IndexNow script | Comma-separated paths for a manual IndexNow submission |

Notes:

- A missing `DATABASE_URL` does not prevent static/build-time rendering. Database-backed
  forms, CMS, analytics, sessions, and distributed rate limits require PostgreSQL and
  return safe errors or fail closed when it is unavailable; do not treat fallback pages
  as evidence that those operations are healthy.
- Hosted Postgres (Neon, Supabase, Vercel Postgres, Railway, Render, RDS…) is detected
  automatically and connected over TLS. `?sslmode=require` in the URL also works.
- On serverless platforms the pool automatically drops to a single connection per
  invocation, which is the recommended setting for Fluid Compute / Lambda.

## 3. Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel.
2. Framework preset: **Next.js** (auto-detected). Build command `npm run build`,
   output `.next` — the defaults are correct.
3. Add `DATABASE_URL`, `ADMIN_PASSCODE`, `ADMIN_SESSION_SECRET`, and the verified
   `TRUSTED_PROXY_HOPS` value under **Settings → Environment Variables**. Do not copy
   production secrets into Preview or Development.
4. Before deploying application code, apply the reviewed, versioned migration once against the production database:

   ```bash
   npm run db:migrate
   npm run db:check
   ```

   Configure `DATABASE_URL` through the host's secret manager; never put credentials in source control or shell history. Take a provider snapshot/PITR checkpoint first. Do not use `drizzle-kit push` in production or seed demo leads. See [Database operations](docs/DATABASE-OPERATIONS.md) for backup, restore and rollback guidance.

### Render (Node web service)

A Render Blueprint template is included in [`render.yaml`](./render.yaml). Apply its
build/start/health-check settings to the existing production service at
`https://trupaid.onrender.com`; do not create a replacement database or overwrite its
`DATABASE_URL` until you have confirmed which database contains the production data and
verified a current backup.

- **Build command:** `npm ci && npm run build`
- **Start command:** `npm run start -- --hostname 0.0.0.0`. Next.js uses Render's
  injected `PORT` when no explicit `--port` is supplied; do not hardcode port 3000.
- **Health check:** `/api/ready` (returns 200 only when the configured PostgreSQL
  database is reachable and all required tables are present).
- **Required service environment:** `DATABASE_URL`, `ADMIN_PASSCODE`,
  `ADMIN_SESSION_SECRET`, and `TRUSTED_PROXY_HOPS`. Keep all four in Render's
  Environment settings, never in build arguments or source control. The admin passcode
  must be unique and at least 16 characters; the independent session secret must be at
  least 32 characters. Generate both in a trusted password manager or secure operator
  environment. Do not paste them into a terminal command, log, issue, or chat.
- `TRUSTED_PROXY_HOPS` must be the verified count for the proxy-sanitized
  `X-Forwarded-For` chain. Do not guess it; confirm the Render ingress behavior using
  Render's service configuration/documentation and sanitized request observations.
- `ROBOTS_NOINDEX` must be unset or `0` on production; `1` is for non-production only.
- The service is database-backed. Render's ephemeral filesystem is not a database or
  durable storage layer. Use the existing managed PostgreSQL database and keep its
  current `DATABASE_URL`; do not add a disk or run demo seeding to preserve site data.
- No migration is run automatically at build or service startup. Before applying
  `npm run db:migrate` once from a trusted Render Shell/deployment environment, take a
  provider backup and review `drizzle/0000_production_baseline.sql` against the actual
  production schema. That migration includes conditional schema changes and data
  updates; do not run it blindly against an existing production database. Verify with
  `npm run db:check` and `/api/ready` after the approved migration.

`src/instrumentation.ts` validates required production settings at server startup,
not during `next build`. It reports the names and requirements for invalid settings
without printing secret values. The website can only complete Render startup after the
required environment variables and database are configured.

### Other platforms

- **Netlify** — Next.js runtime is auto-detected; same environment variables.
- **Docker / Railway / VPS** — `npm ci && npm run build && npm run start`
  behind any reverse proxy.
- **Static export** — not recommended (admin/CMS and APIs need a server).

## 4. Pages

| Group | Routes |
| --- | --- |
| Core | `/`, `/about`, `/how-it-works`, `/why-trupaid`, `/switching-to-trupaid`, `/pricing`, `/case-studies`, `/integrations`, `/security`, `/locations`, `/contact` |
| Conversion | `/request-billing-review`, `/request-consultation`, `/thank-you` |
| Services | `/services` + 11 detail pages (billing & RCM, coding, denial management & appeals, A/R management, charge & payment posting, credentialing, eligibility verification, prior authorization, financial reporting, patient billing support) |
| Specialties | `/specialties` + 24 detail pages, each with unique challenges, approach, imagery and FAQs |
| Resources | `/resources`, `/guides`, `/provider-resources`, `/blog` + articles, `/faq`, `/roi-calculator`, `/patient-helpdesk`, `/sitemap` |
| Legal | `/privacy-policy`, `/terms-of-service`, `/hipaa-privacy`, `/accessibility-statement` |
| Admin | `/admin` (owner console) |

Primary navigation: **Home · Services · Specialties · Why TruPaid · Resources · Contact**
with one primary CTA — **Request a Billing Review**.

### Content integrity

Every public claim is backed by `src/lib/business-facts.ts`. Performance statistics,
testimonials, case-study outcomes, star ratings and specific prices were removed because they
could not be verified; see `docs/BUSINESS-FACTS.md` for the register of what is verified and
the list of items awaiting company confirmation.

### URL migration

`next.config.ts` maps the legacy WordPress URLs 1:1 to their new equivalents (for example
`/medical-billing-services` → `/services/medical-billing-rcm`, `/help-center` → `/faq`,
`/terms-and-conditions` → `/terms-of-service`), plus `-medical-billing` specialty aliases and
retired-route aliases. Nothing redirects to the homepage. Mapping rationale:
`docs/WEBSITE-AUDIT.md`.

## 5. Owner console

Open **`/admin`** and enter the passcode (`ADMIN_PASSCODE`).

| Tab | What it does |
| --- | --- |
| **Overview** | 7/30-day page views, 14-day traffic chart, mobile share, top pages, referrers, latest enquiries, estimated pipeline value |
| **Enquiries** | Searchable enquiry queue from every form, with status pipeline and detail panel |
| **Articles** | Create, edit, publish/unpublish and delete blog posts; publishing appears instantly on `/blog` and the homepage |

Traffic figures are first-party and cookie-free. The admin area is excluded from
tracking, and `/api/health` always returns `200` so platform health checks keep a
working deployment in rotation.

Article editor formatting: `## Heading`, `- bullet`, `> quote`, blank line separates
paragraphs. Cover images can be picked from the bundled library or any URL.

## 6. Data model (`src/db/schema.ts`)

| Table | Purpose |
| --- | --- |
| `leads` | Form submissions with qualification, journey intent, UTM attribution and an `is_demo` flag excluded from production-facing queues and metrics |
| `lead_status_changes` | Non-sensitive status transition audit trail for enquiry updates |
| `admin_session_revocations` | Hashed token revocation records with automatic expiry cleanup |
| `api_rate_limits` | Atomic shared rate-limit windows for production instances |
| `subscribers` | Newsletter list |
| `patient_statements` | Legacy table retained for compatibility; online lookup/payment routes are disabled and the demo seed no longer populates it |
| `articles` | Blog/CMS content with draft → published workflow and view counts |
| `page_views` | First-party, cookie-free traffic events (path, device class, referrer host) |
| `events` | Conversion events (lead submitted, CTA click, phone/email click) — no PII |

`drizzle/` contains the versioned, reviewed PostgreSQL migrations. Deployments must run
`npm run db:migrate` and verify with `npm run db:check` before serving traffic. Runtime
requests perform only a database readiness probe; they never create or alter tables or seed data.

## 7. Project structure

```
public/
  assets-manifest.json   every asset with its local path + remote fallback link
  brand/         TruPaid logo lockup and TP monogram (dark + white variants)
  images/        all photography used across pages, specialties and blog covers
  og-trupaid.jpg social share image
src/
  app/           routes (App Router), API routes, sitemap, robots, icons
    admin/       owner console (auth via httpOnly cookie)
    api/         leads, newsletter, patient lookup/pay, live feed, analytics, admin
    globals.css  design tokens + embedded webfonts
  components/    hero, sections, motion, live feed, forms, Photo, Logo, map, UI primitives
  db/            Drizzle schema, client, bootstrap/seed
  lib/           content, specialties (24 programs), company (case studies, locations,
                 integrations, security), assets (remote fallbacks), CMS + analytics
```

## 8. Performance & deployment notes

- Fonts (Schibsted Grotesk + Instrument Sans, latin subsets) are **embedded in
  `globals.css` as base64 `@font-face` data URIs**: no build-time file resolution, no
  network fetch, no FOUT caused by a separate request.
- Images are local, pre-optimized JPEGs rendered through `<Photo>`, which swaps to a
  branded gradient panel if a file is ever unavailable — layouts never break.
- Schema changes are applied by the versioned deployment migrations; runtime readiness
  checks do not attempt schema repair or seeding.
- The live revenue-desk feed is a short JSON poll (`/api/live`), **not** a long-lived
  stream, so it is safe on serverless platforms with short function limits.
- `pg` is listed in `serverExternalPackages` so the native driver is never bundled.
- Analytics are first-party and cookie-free; the admin area is excluded from tracking.
- `/api/health` is a liveness endpoint and reports `{ status: "healthy" | "degraded", database: true | false }`; `/api/ready` returns `503` until PostgreSQL is reachable and required migrated tables exist. Route traffic only after readiness succeeds.
- If the database is unreachable, pages render from bundled fallback content, forms
  return a clear JSON message, and nothing throws at build or request time.
- Images degrade gracefully: local file -> remote URL (`src/lib/assets.ts`) -> gradient
  panel. The logo degrades to an inline SVG wordmark. See `ASSETS.md` for every link.
- Internal linking is verified: `node scripts/check-assets.mjs` audits assets, and every
  route in the header, footer and `/sitemap` hub resolves; `src/app/sitemap.ts` derives entries from the current content registries and database-backed published articles.

## 9. Content regression system

Automated checks keep every published page distinct, useful and correctly targeted. They run
offline against the content libraries (no network, no AI service).

```bash
npm run content:audit          # inventory + similarity + metadata + keyword + link reports
npm run content:test           # policy tests A–L plus detector self-tests (CI gate)
npm run content:audit -- --live=http://localhost:3000   # also crawl every rendered page
npm run content:baseline       # refresh content-baseline.json after approved edits
npm run verify                 # typecheck + lint + content:test + asset audit
```

Reports are written to `reports/`: `content-inventory.{json,md}`, `content-similarity-report.json`,
`content-uniqueness-report.md`, `keyword-ownership-report.csv`, `seo-metadata-duplicates.csv`,
`content-regression-report.md`. CI: `.github/workflows/content-regression.yml`.

Policy: exact duplicates, duplicate titles/descriptions, templated specialty pages, keyword
cannibalisation on the same intent, broken internal links and canonical errors fail the build.
High-similarity pairs (80–89%) are review warnings; moderate (65–79%) are report-only. Approved
exceptions live in `content-exceptions.json` with an owner and a reason.

## 10. Theme and accessibility

- **Light / dark / system theme** with semantic tokens (`src/app/globals.css`), no flash
  (inline pre-paint script), persisted per browser.
- **Display settings** panel in the header: theme, reduced motion, larger text.
- **Reduced motion** is honoured from the OS setting *and* the in-site control — it disables
  Lenis smoothing, GSAP scroll-linked motion, Framer reveals and the ambient canvas.
- Animation ownership: GSAP owns scroll choreography, Framer Motion owns component
  interaction, CSS owns hover/focus, canvas 2D owns the ambient background (no WebGL).

## 11. SEO, GEO & AEO

Search discovery is implemented as infrastructure, not ad-hoc tags:

- **One entity graph** (`src/lib/seo.ts`): `Organization` + `WebSite` + `ProfessionalService`,
  referenced by `@id` from page-level `Service`, `WebPage`, `BreadcrumbList`, `BlogPosting`,
  `ItemList` and `FAQPage` nodes. Nothing unverified is asserted — no ratings, reviews, prices,
  awards or invented `sameAs`.
- **FAQPage only where the Q&A is visible** (11 service pages, 24 specialty pages, `/faq`).
- **Answer inventory** (`src/lib/faq.ts`): 31 direct-answer questions, each with one owning URL and a
  funnel stage; rendered on `/faq` grouped by stage.
- **Keyword ownership**: every service carries a `primaryKeyword`; the registry maps one query to
  one URL. Conflicts fail the build.
- **Sitemap**: canonical-only URLs, no fragments, `lastmod` from content dates.
- **robots.txt**: public allow, `/admin` + `/api/` disallow, `Host` + `Sitemap`, explicit
  AI/answer-engine crawler policy (a documented business decision).
- **47 redirect rules** for legacy URLs, verified 308 → 200 in one hop.
- **Security headers** in `next.config.ts`.

```bash
npm run seo:audit     # offline: metadata, keywords, uniqueness, schema policy, links
npm run seo:test      # same, exits 1 on critical findings (CI gate)
npm run seo:live      # crawl a running server: status, canonical, H1, JSON-LD, links, redirects, orphans
npm run seo:baseline  # snapshot for regression comparison
npm run indexnow      # optional: submit changed URLs (needs INDEXNOW_KEY)
```

Reports land in `reports/seo/` — audit, keyword research, keyword→URL map, search-intent map,
competitor analysis, architecture, schema validation, internal links, redirect inventory,
regression, GEO baseline, local SEO decision, platform status, Core Web Vitals status and the
final report.

**Not measurable from the build environment:** Google Search Console, Bing Webmaster, GA4, Lighthouse
and AI-visibility rows. Manual steps for each are documented in `reports/seo/search-platform-status.md`.

## 12. Interactive experience

- **Illustrative revenue dashboard** (`src/components/dashboard.tsx`) — hand-built SVG charts
  (trend, donut, bars, progress rows, sparklines) with tooltips, `role="img"` descriptions and
  reduced-motion support. Every value is labelled as an illustrative sample; no TruPaid
  performance statistic is invented. `VerifiedKpiStrip` uses documented facts only.
- **Service explorer** and **billing-model comparison** (`src/components/service-explorer.tsx`) —
  accessible tablists with arrow/Home/End keys.
- **Two-stage exit-intent system** (`src/components/exit-intent.tsx` +
  `src/lib/exit-intent-machine.ts`) — a pure state machine with 15s engagement gate, 25s cooldown,
  max two offers per session, conversion suppression, excluded routes, focus trap, Escape,
  scroll lock, and a touch fallback (never the back button). Desktop detection uses real mouse
  movement + top-edge mouse-out; `(pointer: fine)` is not used because it is false in some real
  environments.
- **Conversion events** (`src/lib/track.ts`) for popup impressions/dismissals/CTAs, calculator
  start/complete, tab selections and lead submissions — names and short labels only, never
  personal data. Unknown names cannot leak through (stored as `custom`).

Tests:

```bash
npm run exit:test                                      # state machine, 12 checks
node scripts/exit-intent-browser-test.cjs http://localhost:3000   # real browser, 19 checks
node scripts/experience-browser-test.cjs http://localhost:3000    # visuals/a11y/responsive + screenshots
```

Reports and screenshots: `reports/experience/`.

## 13. Colour system & typography

Design tokens live in `src/app/globals.css` as semantic roles on `:root` and `.dark`, mapped
through `@theme inline` so Tailwind utilities resolve to them. Components never use raw hex.

| Role | Light | Ratio on `--c-paper` | Use |
| --- | --- | --- | --- |
| Heading | `#05261c` | 15.9:1 | H1–H4, card titles, `strong` |
| Body | `#33413b` | 10.5:1 | paragraphs and lists |
| Label / metadata | `#61716a` | 5.1:1 | eyebrows, meta rows, field labels |
| Accent | `#10604a` | 7.4:1 | links, highlighted words, stat numerals |
| Accent tint | `#eaf3ec` | — | eyebrow chip background |
| Chart series 2 | `#96742f` | 4.3:1 | secondary data series |
| Error / negative | `#a84a2a` | 5.6:1 | errors, "not included" |

`body` defaults to `text-body`; headings opt into the heading colour, so paragraphs and headings are
never the same colour. Eyebrow labels are tinted chips (`.eyebrow`), and accordions separate the
question (heading colour, accent when open) from the answer (body colour, accent left rail).

```bash
npm run contrast:audit   # asserts WCAG 2.2 AA for 46 token pairings, light + dark
```

## 14. Scripts

```bash
npm run dev         # development server
npm run build       # production build
npm run start       # production server
npm run lint        # ESLint
npm run typecheck   # TypeScript, no emit
ALLOW_DEMO_SEED=YES_I_UNDERSTAND node scripts/seed.mjs  # local loopback dev/test DB only; inserts marked demo leads, never statements
node scripts/check-assets.mjs # verify every referenced image exists and has a remote link
npm run content:audit        # duplication, metadata, keyword and link audit
npm run content:test         # content regression tests
npm run contrast:audit       # WCAG 2.2 AA check of the design tokens
npm run seo:audit            # SEO metadata / keyword / schema-policy audit
npm run seo:live             # live crawl SEO validation + regression gate
```
