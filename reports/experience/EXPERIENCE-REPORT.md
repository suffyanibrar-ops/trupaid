# TruPaid Billing — Premium interactive experience (PROMBS-inspired)

Date: 2026-02-14 · Implemented in the existing Next.js 16 / React 19 / Tailwind v4 / Framer Motion /
GSAP / Lenis codebase. **No new dependencies were added.**

---

## 1. Design audit — reference vs TruPaid

**What PROMBS does (studied at https://prombs.com, live HTML):** a hero with a hard numeric KPI row
(25 days, 2 %, 98 %, 100 %), a "Revenue Dashboard" product screenshot, a four-pillar framework,
core-solutions cards, a "traditional vs PRO" comparison, specialty chips, a revenue-loss calculator,
an instant pricing-quote form, case-study cards with client names, a logo marquee and an FAQ.

**What TruPaid already had:** brand, embedded fonts, semantic light/dark tokens, GSAP scroll
choreography, Lenis, Framer Motion primitives, interactive revenue-cycle explorer, service finder,
ROI calculator, SEO/structured-data foundation, two content regression suites.

**What was missing versus the reference:** a *financial dashboard* visual, chart components, an
interactive service tab system, a billing-model comparison, a two-stage exit-intent conversion
system, and conversion events for these interactions.

**What I deliberately did NOT copy:** PROMBS's numeric KPIs (25 days, 98 %, 100 % retention) and
named client case studies are *claims TruPaid cannot support* — `docs/BUSINESS-FACTS.md` forbids
publishing unverified statistics. Replacements:

| PROMBS pattern | TruPaid implementation |
| --- | --- |
| "25 days / 98 % / 100 %" KPI row | `VerifiedKpiStrip` — 48–72h onboarding, 50 states, 11 services, 24 specialty programmes (all documented facts) |
| "Revenue Dashboard" screenshot | `RevenueDashboard` — real, responsive SVG charts, labelled **"Illustrative example — not actual TruPaid performance data"** in the header badge, the aria labels and a footnote |
| Client case studies | Unchanged: honest measurement framework; no invented clients |
| Instant pricing quote | Unchanged: pricing models explained, no published rate |
| Logo marquee | Existing restrained payer marquee retained; no invented EHR partnerships |

---

## 2. Typography and palette

Existing typography was already the right choice and is unchanged — **Schibsted Grotesk** (display)
and **Instrument Sans** (body), both embedded in `globals.css` as base64 `@font-face` (no network
request, no build-time file resolution).

The palette was **refined rather than replaced**: the semantic tokens (`heading`, `ink`, `evergreen`,
`emerald`, `mint`, `sage`, `gold`, `clay`, `muted`, `faint`, `line`) already provide a deep-green
authority surface plus restrained teal/gold accents and a designed dark theme. The new dashboard
consumes those tokens exclusively, so light/dark switching needs no chart-specific overrides.

New tokens used by the dashboard: `--c-evergreen` (primary series), `--c-gold` (comparison series),
`--c-clay` (warning bucket), `--c-mint`/`--c-sage` (track fills) — all already defined for both themes.

---

## 3. Dashboard widgets and chart technology

**No charting library was installed.** Charts are hand-built SVG in `src/components/dashboard.tsx`
(`viewBox`-based, so they scale without JS), which keeps the bundle small and avoids a second
animation system.

| Widget | Type | Notes |
| --- | --- | --- |
| Collections trend | multi-series area + line | hover/touch tooltip, dashed comparison series, grid lines |
| Claim status | donut | precomputed segment offsets (no render mutation) |
| A/R ageing | bar chart | 14px top headroom so value labels never clip |
| Denial categories | progress rows | in-view animation via variant propagation from the track |
| KPI tiles | sparkline + delta | 12-point sparklines, arrow + delta direction |
| Verified KPI strip | text tiles | documented facts only |

**Accessibility:** each data chart carries `role="img"` + a descriptive `aria-label` and `<title>`
(3 data charts). Sparklines are decorative and `aria-hidden`. All animation is transform/opacity
with `once: true` and reduced-motion bypasses.

**Data integrity (the rule that shaped this section):** every value is an illustrative sample. It is
labelled in the panel header ("Illustrative sample" badge), in each chart's accessible name, and in a
visible footnote. TruPaid publishes no operational statistic it cannot verify.

---

## 4. Interactive sections

**Service explorer** (`ServiceExplorer`) — 6 services as a vertical tablist with roving tabindex,
arrow/Home/End keys, click-and-hover selection, animated panel swap, keyboard-focusable CTAs.

**Billing-model comparison** (`ModelComparison`) — three tabs (in-house / outsourced / combined),
each with six factual comparison rows plus three operational considerations and a
"reasonable fit when…" line. Balanced and non-promotional; includes where in-house is the better
answer. Footer disclaimer states it is general information.

**Revenue leak calculator** — existing calculator retained, now with the required disclaimer
("Illustrative estimates only. Actual results depend on payer contracts…") and start/complete
tracking events.

**Hero** — existing entrance sequence retained (label → headline → copy → CTAs → dashboard cards),
with the ambient canvas field from the previous pass.

---

## 5. Two-stage exit-intent system

### Architecture
- `src/lib/exit-intent-machine.ts` — pure, deterministic reducer:
  `NOT_ELIGIBLE → READY_FOR_FIRST → FIRST_OPEN → FIRST_DISMISSED → READY_FOR_SECOND → SECOND_OPEN → COMPLETED`,
  with `CONVERTED` absorbing from any state.
- `src/components/exit-intent.tsx` — detection, persistence, dialog behaviour, two distinct offers.

### Detection
Desktop uses **real mouse movement then a mouse-out through the top edge**
(`relatedTarget === null && clientY <= 0`). `(pointer: fine)` is *not* used for gating — the browser
test proved it reports `false` in headless Chrome, which would have sent mouse users to the touch
path. Touch devices fall back to a delayed (30s armed) fast scroll-up after passing 1400px; the
browser back button and tab switching are never intercepted.

### Stage 1 — "Before you go" (billing review request)
Dark gradient header, three benefit lines, minimal form (name, work email, optional practice name),
honeypot, inline validation, existing `/api/leads` endpoint (`source: exit-intent-first`,
`intent: billing-review`), explicit "no patient information" note, "Maybe later" secondary action.
Success renders in-place only after the backend confirms `ok: true`.

### Stage 2 — "One more thing" (a genuinely different offer)
No form. Three existing, real destinations: medical billing guides, onboarding checklist & glossary,
and a consultation request. Distinct copy, distinct visual treatment, and a line telling the visitor
it is the last prompt.

### Frequency and state
- Eligibility: **15 s** minimum + at least one scroll/interaction (`EXIT_ELIGIBILITY.minTimeMs`).
- Inter-offer cooldown: **25 s** after a dismissal before the second offer can appear.
- **Maximum two offers per session**; `COMPLETED` and `CONVERTED` are absorbing.
- A successful submission anywhere (`markConverted()`) suppresses all offers.
- Session state in `sessionStorage`; a stale "open" state on reload is normalised to dismissed/completed.
- 7-day restart cooldown in `localStorage` after a completed sequence.
- Storage failures are caught and degrade to in-memory state (`loadExitState` returns
  `NOT_ELIGIBLE`, `saveExitState` no-ops) — verified by test.
- Excluded routes: `/admin`, `/thank-you`, request/contact/patient paths.

### Accessibility
`role="dialog"`, `aria-modal="true"`, labelled by the headline, described by the intro paragraph,
focus moved inside on open, Tab/Shift+Tab trapped, Escape closes, focus restored to the previously
focused element, background scroll locked and restored, visible close button, reduced-motion path
shows content instantly with no movement. Verified in the browser: focus-inside = true, body
overflow = hidden.

---

## 6. Analytics events

Added to the server allow-list (`/api/analytics/event`) and emitted through `src/lib/track.ts`:

`exit_intent_first_shown`, `exit_intent_first_dismissed`, `exit_intent_first_cta_clicked`,
`exit_intent_second_shown`, `exit_intent_second_dismissed`, `exit_intent_second_cta_clicked`,
`billing_calculator_started`, `billing_calculator_completed`, `service_tab_selected`,
`consultation_cta_clicked`, `billing_review_submitted`, `comparison_tab_selected`.

Only event name, a short label and the path are stored — **never** names, emails, phone numbers,
practice names or form contents. An unknown event name is stored as `custom`, so an accidental
`patient_name` value cannot leak through as itself (verified against the database).

Event allow-list is prepared for A/B measurement (offer version, CTA wording, delay) without any
tracking-script change.

---

## 7. Test results

### State machine — `npm run exit:test` → **12 passed, 0 failed**
T1 first offer opens · T2 dismiss → FIRST_DISMISSED · T3 second offer after cooldown ·
T3b blocked without cooldown · T4 no third offer · T5/T5b conversion suppresses ·
T6 no trigger without engagement · T7 conversion routes excluded · T9 restored after reload ·
T10 storage blocked degrades · T11 timing constants.

### Real browser — `node scripts/exit-intent-browser-test.cjs` → **19 passed, 0 failed**
Headless Chrome, 1440×900 and 390×844. Confirmed:
B1 no dialog before engagement · **B1b stage 1 appears** · B1c focus inside dialog ·
B1d scroll locked · B2 dismiss closes · **B3 state = FIRST_DISMISSED** ·
B3b cooldown blocks immediate second offer · **B4 stage 2 appears after cooldown with different copy** ·
B5 state = COMPLETED · B6 no third offer · B7 persists across reload · B8 converted visitor sees nothing ·
B9 `/request-billing-review` never interrupted · B10 reduced motion still shows content ·
B11/B12 mobile ignores desktop mouseout · B13 no page errors.

### Experience / visual browser suite — `node scripts/experience-browser-test.cjs` → **16 passed, 0 failed**
Charts render as accessible SVG (3 data charts with aria-labels) · illustrative labels present ·
KPI tiles present · service tabs switch on click **and** arrow keys · comparison tabs switch ·
calculator responds to input and shows the disclaimer · FAQ accordion toggles ·
**no horizontal overflow at 360 / 390 / 768 / 1024 / 1440 / 1920** · zero console errors.
A wider scan at 320–1920 (14 widths) also passed with no overflow.

Screenshots captured in `reports/experience/`: `home-desktop-light.png`, `home-desktop-dark.png`,
`home-dashboard-light.png`, `home-dashboard-dark.png`, `home-dashboard-mobile.png`,
`home-mobile-light.png`, `services.png`, `specialty.png`, `article.png`, `consultation.png`.

### Bugs the browser tests caught and I fixed
1. **Pointer detection** — headless/hybrid Chrome reports `(pointer: fine) = false`, so the desktop
   path never ran. Replaced the media-query gate with real mouse-movement detection.
2. **Header overflow at 1024px** — adding the theme toggle and accessibility panel pushed the header
   to 1114px wide. Core nav links tighten below `xl`; the home link and the standalone theme toggle
   only appear from `xl` (the settings panel still carries theme, motion and text size).
3. **Progress bars never filled** — an element animated to `scaleX(0)` has a zero-width bounding box,
   so `whileInView` never fired. The observer now sits on the always-sized track and variants
   propagate to the fill.
4. **Bar-chart labels clipped** — added top headroom and a slightly extended viewBox.

### Regression gates after the changes
| Gate | Result |
| --- | --- |
| `npx next typegen` | passed |
| `tsc --noEmit` | passed |
| `eslint .` | 0 errors |
| `npm run build` | passed |
| `build_and_start` healthcheck | passed (`status: healthy`) |
| `npm run exit:test` | 12 / 12 |
| `npm run content:test` | 16 passed, 1 warning, 0 failed |
| `npx tsx scripts/seo-audit.ts --live=… --test` | 70 pages crawled, **0 critical, 0 warnings** |
| `node scripts/check-assets.mjs` | passed |

### SEO protection
All new dashboard/comparison/tab content is **server-rendered HTML** (verified in the response
before hydration — "Revenue cycle overview", "Collections trend", "A/R ageing", "In-house billing",
"Combined (in-house + specialist support)" all present in the initial markup). Interactive tabs use
`role="tablist"` with the first panel rendered server-side, so service and comparison copy is
crawlable. The modal is **not** in the initial HTML (`aria-modal` count = 0 in SSR output) and the
exit-intent logic ships in the client bundle only. Titles, descriptions, canonicals, JSON-LD and the
sitemap are untouched — the SEO gate above re-verified all 70 URLs after the redesign.

---

## 8. Performance notes (measured, not claimed)

No Lighthouse run was possible in this environment (no browser in the final validation path — the
browser tests above used a separately installed Chrome). What is measurable from the code:

- **No chart library** — three charts are ~350 lines of SVG; no Recharts/Chart.js bundle.
- **No 3D library** — the ambient hero field remains canvas 2D.
- **No new dependencies** in `package.json`.
- Charts animate only `transform`, `opacity` and `pathLength`, gated with `whileInView` + `once`.
- The exit-intent component renders `null` until hydrated and adds no server HTML.
- Existing LCP/INP/CLS work from the previous pass is unchanged (server-rendered hero, embedded
  fonts, explicit image dimensions, deferred map).

Run Lighthouse on `/` (mobile + desktop, light + dark) to record figures — the previous
`reports/seo/core-web-vitals.md` lists the procedure.

---

## 9. Files

**New**
`src/components/dashboard.tsx` (charts + `RevenueDashboard` + `VerifiedKpiStrip`),
`src/components/exit-intent.tsx` (two-stage system),
`src/components/service-explorer.tsx` (`ServiceExplorer`, `ModelComparison`),
`src/lib/exit-intent-machine.ts`, `src/lib/track.ts`,
`scripts/exit-intent-test.ts`, `scripts/exit-intent-browser-test.cjs`, `scripts/experience-browser-test.cjs`,
`reports/experience/` (this report + 10 screenshots).

**Modified**
`src/app/page.tsx` (revenue-cycle overview section, service explorer, comparison),
`src/components/forms.tsx` (calculator disclaimer + start/complete events, `markConverted`),
`src/app/api/analytics/event/route.ts` (event allow-list),
`src/app/layout.tsx` (mount `ExitIntent`),
`src/components/site-header.tsx` (responsive tightening; no overflow at 1024px),
`package.json` (`exit:test`, updated `verify`), `.github/workflows/content-regression.yml`.

**Dependencies added:** none.

---

## 10. Remaining items

1. **Exit-intent effectiveness is unmeasured.** The events exist; no baseline or A/B test has run, so
   no claim is made that the popups improve conversion. Instrument, then measure after ~2 weeks.
2. **Second-stage "downloadable checklist"** was not created as a PDF — the second offer links to
   existing pages (guides, provider resources, consultation) rather than promising a file that does
   not exist.
3. **Lighthouse / Core Web Vitals numbers** still need a browser-based run (procedure documented).
4. **Mobile fallback tuning** (30s arm, 1400px depth, fast scroll-up) is a first guess and should be
   validated against real mobile analytics.
5. **Business facts** still pending owner confirmation (statistics, pricing, testimonials, canonical
   email/phone) — see `docs/BUSINESS-FACTS.md`. Adding verified numbers is the single biggest upgrade
   available for both the dashboard credibility and SEO.
