# Content Regression System + Interactive Experience — Final Report

**Date:** 2026-02-14
**Scope:** Objective A (automated content-duplication regression system) and Objective B (premium
interactive experience), continuing the existing Next.js 16 / React 19 / Tailwind v4 /
Drizzle / PostgreSQL codebase at the time of the original report. The database was migrated to SQLite in the 2026-12-21 overhaul; database details here are historical.

---

## A. Content regression system

### What was built

| Piece | Path | Purpose |
| --- | --- | --- |
| Audit engine | `scripts/content-audit.ts` | Inventories every page, then runs exact, near-duplicate, section, specialty, metadata, keyword, thin-content, link, canonical and baseline-regression checks |
| Similarity library | `scripts/lib/similarity.ts` | Normalisation, 5-word shingles, Jaccard, TF-IDF cosine, name-stripping — exported so it can be unit tested |
| Test harness | `scripts/content-test.ts` | Detector self-tests + policy tests A–L; exits non-zero on blocking findings |
| Exceptions register | `content-exceptions.json` | Approval mechanism with owner + reason (shared FAQ pools, approved pairs, approved losses) |
| Baseline | `content-baseline.json` | Snapshot for regression comparison |
| CI | `.github/workflows/content-regression.yml` | typecheck → lint → content:audit → content:test → asset audit → upload reports |
| Commands | `npm run content:audit`, `content:test`, `content:baseline`, `verify` | |

### Numbers from the current run

| Metric | Result |
| --- | --- |
| Documents analysed (source mode) | **75** (74 indexable) |
| Services / specialties | 11 / 24 |
| Blog articles / guides | 6 / 6 |
| Documents compared (≥60 words) | 69 |
| Exact duplicate documents | **0** |
| Very-high similarity pairs (≥90%) | **0** |
| High similarity pairs (80–89%) | **0** |
| Moderate similarity pairs (65–79%) | **0** |
| Repeated section blocks | **0** |
| Specialty pages flagged as templated | **0** (highest name-stripped similarity: 14.8%) |
| Keyword cannibalisation conflicts | **0** |
| Duplicate titles / descriptions / H1s | **0 / 0 / 0** |
| Broken internal links (inventory) | **0** |
| Canonical issues | **0** |
| Thin-content review items | **26** (non-blocking; see below) |
| Content regressions vs baseline | **0** |
| Live crawl | **69 pages**, all 200, all with exactly one H1, description and canonical |

### Detector verification (this is the important part)

The engine is not taken on trust. `scripts/content-test.ts` runs synthetic checks:

- identical text → **100.0%** combined similarity
- a specialty paragraph with the name swapped ("Cardiology" → "Podiatry") → **93.2%**, and still 93.2% after stripping the name — i.e. the "replace the specialty word" trick is caught
- genuinely unrelated service copy → **2.2%** (below the 65% review threshold)
- normalisation ignores HTML tags, punctuation and case

A corpus-level fault injection was also attempted; it did not modify the content (the patch failed), so the detector was verified through the synthetic self-tests above rather than a corrupted corpus.

### Classification thresholds (review triggers, not verdicts)

| Combined score | Classification | Policy |
| --- | --- | --- |
| 100% normalised | Exact duplicate | Build failure unless approved |
| ≥ 90% | Very high | Review gate — build failure for unapproved pairs |
| 80–89% | High | Warning |
| 65–79% | Moderate | Report only |
| < 65% | Not compared as a duplicate | — |

Nothing in the system deletes, redirects or canonicalises a page. Resolutions are recorded
in `content-exceptions.json` with an owner and a reason, so nothing can pass silently.

### Reports produced (`reports/`)

- `content-inventory.json` / `.md` — every page with title, description, canonical, H1, primary keyword, intent, word count, indexability and internal links; shared FAQ pools are listed separately and excluded from editorial checks.
- `content-similarity-report.json` — full evidence: pairs, sections, specialty checks, metadata, keyword conflicts, thin pages, broken links, canonicals, live crawl.
- `content-uniqueness-report.md` — human-readable verdicts and top similar pairs.
- `keyword-ownership-report.csv` — one row per URL: primary keyword, intent, conflict, action.
- `seo-metadata-duplicates.csv` — duplicate title/description/H1 rows.
- `content-regression-report.md` — changes against the stored baseline.

### Remaining manual review item

**Thin content (26 pages).** Specialty and service pages carry roughly 143–170 words of unique
editorial copy in the content library (they render more, including shared headings and related
links). Word count is treated as a *prompt for review*, never an automatic verdict, so these
are reported as warnings rather than failures. Recommendation: enrich each specialty with one
specialty-specific workflow section and one payer/documentation note. This was deliberately
not padded with generated filler, which the brief forbids and which the duplication engine
would flag.

---

## B. Interactive experience

### Design tokens and theme system

- **All colour is now semantic.** The 12 hardcoded hex values and 230 arbitrary colour
  utilities were swept into tokens (`cream`, `paper`, `surface2`, `heading`, `ink`, `forest`,
  `pine`, `evergreen`, `emerald`, `mint`, `sage`, `sand`, `gold`, `clay`, `muted`, `faint`,
  `line`, `on-dark`). `@theme inline` maps them to Tailwind utilities so the palette can be
  swapped at runtime.
- **Light and dark palettes** are defined in `:root` and `.dark`. Dark mode is a designed
  palette (`#06120f` page, `#0c1a16` cards, `#e9f2ed` headings, `#a9bab3` body text), not an
  automatic invert; contrasting bands stay dark in both themes.
- **Dark-mode overrides** exist for the decorative gradient classes (`mesh-hero`, `mesh-soft`,
  `mesh-dark`, `gradient-cream`, `.image-frame`, `.card-soft`, selection).
- **Preferences**: light / dark / **system**, persisted in `localStorage`, applied by an inline
  head script before first paint (no flash, no hydration mismatch — `suppressHydrationWarning`
  on `<html>`), re-applied live when the OS theme changes.

### Accessibility controls

A settings panel in the header (dialog with `aria-expanded`, Escape-to-close, focus returned to
the trigger) exposes:

- **Colour theme** — light / dark / system
- **Motion** — full / reduced (sets `data-motion="reduced"`, which disables CSS animation,
  Lenis smooth scrolling, GSAP scroll-linked movement, Framer reveals, the canvas field, and
  the marquees). The OS `prefers-reduced-motion` setting is honoured independently and both
  are combined in `useReducedMotionPref()`.
- **Text size** — default / larger (root font size), persisted.

Automated accessibility scan (axe) was **not** run — no browser is available in this
environment. Manual checks are listed in §E.

### Animation architecture (ownership model)

| Concern | Owner | Where |
| --- | --- | --- |
| Scroll choreography, timeline sequences | **GSAP + ScrollTrigger** | `src/components/visuals.tsx` — claims workflow line draw and stage reveals |
| Smooth scrolling | **Lenis** | `src/components/motion.tsx` `SmoothScroll` (single instance, respects reduced motion, anchor handling, torn down on unmount) |
| Component interaction | **Framer Motion** (`framer-motion`, already installed — no second Motion package added) | reveals, staggers, hero entrance, counters, nav drawer, mobile menu, accordions, dialogs, interactive panels, reading progress |
| Simple hover/focus | **CSS** | buttons, cards, underlines, spotlight |
| Ambient background | **Canvas 2D** (no WebGL) | `src/components/ambient-field.tsx` |

Performance rules applied: only `transform`/`opacity` are animated; no `will-change` sprinkled
globally; the canvas caps DPR at 1.5, drops node count on narrow screens, pauses when the tab
is hidden or the canvas leaves the viewport, re-reads theme colours via `MutationObserver`,
and tears down its rAF loop, listeners and observers on unmount.

**Three.js / React Three Fiber was evaluated and deliberately not used.** The hero visual is an
abstract node-link field; a canvas 2D implementation delivers the same effect at a fraction of
the bundle cost, with no WebGL context-loss handling, no shader compilation and no 3D fallback
requirement. Adding ~600 KB of WebGL runtime for a decorative background would have worked
against the stated performance targets. Everything still renders if canvas is unavailable.

### Interactive features

1. **Revenue-cycle explorer** (`/how-it-works`) — 8 selectable stages (eligibility → reporting), each with owner, turnaround target and a link to the relevant service. Proper `tablist`/`tab`/`tabpanel` semantics, roving tabindex, arrow/Home/End keys.
2. **Service finder** (`/services`) — six billing problems map to a recommended service with reasoning, a link and a consultation path; `aria-pressed` toggles and an `aria-live` result region. Nothing is submitted or stored.
3. **Ambient claim-network field** (homepage hero) — decorative, `aria-hidden`, purely canvas.
4. **Article reading aids** (`/blog/[slug]`) — scroll-progress bar (transform-based, fixed overlay, CLS-safe) and a scroll-spy table of contents; headings now have anchor ids.
5. **Theme toggle + display settings** in the header, on every page.
6. Existing interactions retained: mega-menu, mobile drawer, FAQ accordion, ROI calculator, patient lookup, patient statement flow, admin console.

### Where the 3D/glass requirements landed

- Glassmorphism existed already on floating nav pieces and hero cards (`bg-paper/95 backdrop-blur`); the dark palette keeps those surfaces legible and they retain solid fallbacks.
- No new decorative gradients were added beyond the existing mesh system, which now adapts to both themes.

---

## C. Quality assurance

| Check | Result |
| --- | --- |
| `npx next typegen` | ✅ |
| `tsc --noEmit` | ✅ no errors |
| `eslint .` | ✅ 0 errors |
| `npm run build` | ✅ (72 static pages generated) |
| `build_and_start` healthcheck | ✅ `{status:"healthy",database:true}` |
| `npm run content:audit` | ✅ no blocking findings |
| `npm run content:test` | ✅ 16 passed, 1 warning, 0 failed |
| Live crawl (69 pages) | ✅ all 200, one H1 each, description + canonical present |
| Internal link crawl (83 unique links) | ✅ 0 broken |
| Asset audit | ✅ 20 referenced, 0 missing |
| Route smoke test (41 routes incl. detail pages) | ✅ all 200 |
| Legacy redirects (previously verified, unchanged) | ✅ 308 to correct targets |
| Detector self-tests | ✅ 100% / 93.2% / 2.2% / normalisation |

**Not verified in this environment (stated plainly):**

- **Lighthouse / Core Web Vitals numbers** — no browser is installed in the final sandbox, so no before/after LCP, INP or CLS measurement is claimed. The architectural work targeted these metrics (transform/opacity animation, DPR cap, deferred canvas, local fonts, no new runtime dependencies beyond what already shipped).
- **Playwright / browser regression suite** — not added; the browser tooling was unavailable. Content, link, route and asset verification is server-side and deterministic.
- **axe / automated accessibility scan** — not run. Manual checks: keyboard-reachable tablist with arrow keys, Escape closes the settings dialog and restores focus, `aria-expanded`/`aria-selected`/`aria-pressed`/`aria-live` on the new controls, skip link, focus-visible rings, reduced-motion path, single H1 per page (verified by live crawl), labelled inputs.
- **Visual screenshot comparison** — couldn't be captured without a browser. Dark-mode correctness was verified in the compiled CSS (`.dark` variable block, dark mesh overrides) rather than by screenshot.
- **Cross-browser** testing — not performed.

---

## D. Files

**New**
- `scripts/content-audit.ts`, `scripts/lib/similarity.ts`, `scripts/content-test.ts`
- `content-exceptions.json`, `content-baseline.json`
- `reports/` (6 generated report files)
- `.github/workflows/content-regression.yml`
- `src/components/preferences.tsx` (theme + accessibility provider, toggle, settings panel, reduced-motion hook)
- `src/components/interactive.tsx` (revenue-cycle explorer, service finder)
- `src/components/ambient-field.tsx` (canvas background)
- `src/components/reading.tsx` (reading progress, table of contents)
- `src/lib/guides.ts` (guides extracted from the page so they can be audited)

**Modified**
- `src/app/globals.css` — semantic tokens, dark palette, dark overrides for gradient classes, `data-motion` rules
- `src/app/layout.tsx` — preferences provider, pre-paint bootstrap script
- `src/components/site-header.tsx` — theme toggle + display settings entry point
- `src/components/motion.tsx`, `hero.tsx`, `visuals.tsx`, `live.tsx` — combined reduced-motion preference
- `src/app/how-it-works/page.tsx` — interactive revenue-cycle explorer
- `src/app/services/page.tsx` — service finder
- `src/app/blog/[slug]/page.tsx` — reading progress, TOC, heading anchors
- 45 component/page files — colour token sweep
- `package.json` — `content:audit`, `content:test`, `content:baseline`, `verify` scripts

**Dependencies** — none added. (`framer-motion`, `gsap`, `lenis`, Radix accordion/slot, lucide were already present. `tsx` and `esbuild` were already available in the toolchain.)

---

## E. Remaining risks and approvals

1. **Dark-mode visual QA.** Compiled CSS confirms the palette swap, but no screenshot review was possible. A human pass is recommended on: hero image overlays, `bg-white/…` glass elements, and the dark gradient bands.
2. **Thin content (26 pages)** — editorial enrichment recommended (see §A).
3. **Unverified business facts** are still unpublished; the register lives in `docs/BUSINESS-FACTS.md` (canonical email inbox, after-hours coverage, pricing structure, testimonials, statistics).
4. **Email delivery** for leads is still unconfigured (stored in the configured SQLite database and visible in `/admin`).
5. **3D decision** — the brief allowed Three.js "where it adds real value"; this was declined for performance reasons. Revisit only if a genuinely valuable 3D narrative is designed.
6. **Lighthouse/axe/Playwright** are recommended in CI where a browser is available; the content workflow already runs on every push.
