# Visual design, colour hierarchy & UX — final report

Date: 2026-02-14 · Site: TruPaid Billing · Implemented in the existing Next.js 16 / Tailwind v4
codebase. No framework change, no page removed, no dependency added at runtime.

---

## 1. Main visual problems identified (with measurements)

I inspected the tokens and components, then computed WCAG contrast for every text/background
pairing the site actually uses (`scripts/contrast-audit.ts`) instead of judging by eye.

| Problem | Evidence | Impact |
| --- | --- | --- |
| **Headings and body copy were the same colour** | `body` carried `text-heading`, so any `<p>` without an explicit colour inherited the deep-green heading colour | The whole site looked flat: no visual difference between a headline and a paragraph |
| **Two body greys, neither distinct from the third** | `--c-muted: #4f6259` (6.1:1) and `--c-faint: #71827a` (3.8:1) sat close together and both were lighter than ideal | Supporting text was hard to read; failing labels looked like a third, accidental tier |
| **Secondary labels failed AA** | `text-heading/45` on paper = **2.81:1**, `/40` = 2.45:1, `/30` = 1.90:1 — used on eyebrow labels, card labels, nav chevrons and disclaimers | WCAG 2.2 AA failure on ~46 label instances |
| **Low-opacity text on dark bands failed AA** | `text-on-dark/40`–`/55` on `#061914` = 3.5–4.8:1; dozens of instances | Footer disclaimer, dark-section supporting copy, stat details all below 4.5:1 |
| **Error/negative colour failed AA** | `--c-clay: #c1664a` = 3.92:1 on paper | Error messages and "not included" markers were too light |
| **Second chart series failed non-text AA** | `--c-gold` as a data series = 2.35:1 on paper | The golden donut/bar segment was hard to distinguish |
| **Labels had no visual identity** | `.eyebrow` was plain uppercase text in the accent colour, no background | Sections had weak beginnings; the page read as one continuous block |
| **Stats had no emphasis** | Numbers rendered in the heading colour, identical to the label beneath | Key figures did not stand out |
| **No `h1`/`h2`/`h3` scale distinction** | All four heading levels shared one rule (weight 600, tracking −0.032em, default line-height) | Heading levels looked uniform |
| **FAQ question and answer looked alike** | Both were neutral text at similar weight and tone | Hard to scan a long accordion |

---

## 2. Colour system implemented

All values live in `src/app/globals.css` as semantic tokens on `:root` and `.dark`, mapped through
`@theme inline` so Tailwind utilities resolve to them. Components use roles — no scattered hex.

### Light palette (measured contrast on `--c-paper`)

| Role | Token | Value | Ratio | Use |
| --- | --- | --- | --- | --- |
| Heading | `--c-heading` | `#05261c` | **15.88:1** | H1–H4, card titles, strong text |
| Body | `--c-body` | `#33413b` | **10.54:1** | paragraphs, list items — softer than headings but clearly readable |
| Supporting | `--c-muted` | `#33413b` | 10.54:1 | section descriptions (same family as body, so no accidental third grey) |
| Label / metadata | `--c-faint` | `#61716a` | **5.07:1** | eyebrows, meta rows, field labels (previously 2.8:1) |
| Accent | `--c-accent` | `#10604a` | **7.39:1** | links, highlighted phrases, stat numerals, active states |
| Accent tint | `--c-accent-soft` | `#eaf3ec` | — | eyebrow chip background |
| Brand | `--c-evergreen` / `--c-emerald` | `#10604a` / `#178168` | 7.39 / 4.72 | links, positive deltas |
| Gold (decorative) | `--c-gold` | `#c2a468` | 2.35 (graphic-only) | rules, badges on dark, accents — **never used as text** |
| Gold ink | `--c-gold-ink` | `#7a5f2a` | 5.91:1 | "Illustrative sample" badge text |
| Error / negative | `--c-clay` | `#a84a2a` | **5.62:1** | errors, "not included", third chart series |
| Second chart series | `--c-chart-2` | `#96742f` | 4.27:1 | secondary data series (passes 3:1 non-text) |
| Surfaces | `--c-cream` `--c-paper` `--c-surface2` | `#faf8f2` `#fffdf8` `#f4f1e7` | — | page, card, alternating band |
| Dark band | `--c-ink` / `--c-forest` | `#061914` / `#08281f` | on-dark 17.0 / 14.2:1 | CTA bands, Why section |

### Dark palette

`--c-heading: #f2f7f4` (16.5:1), `--c-body: #d5e1db` (13.3:1), `--c-muted: #a9bab3` (8.8:1),
`--c-faint: #8ea39b` (6.7:1), accent `#35b98f` (7.2:1), `--c-chart-2: #d9bd82` (9.8:1). Status
tokens mirror the light roles so components need no theme branching.

### What changed, in one line each

- The **root cause** was fixed: `body` now defaults to `text-body`, so unstyled paragraphs are
  charcoal while headings opt into deep green. That single change creates the hierarchy.
- New tokens: `--c-body`, `--c-accent`, `--c-accent-soft`, `--c-chart-2`, `--c-success`,
  `--c-warning`, `--c-error`.
- Standardised ladder: **deep green headings → charcoal body → mid-grey labels → green accent**,
  each with a deliberate contrast step (15.9 → 10.5 → 5.1 → 7.4:1).
- 46 failing `text-heading/20–/60` label instances swept to `text-faint` (AA-passing).
- Dark-band supporting text raised to a **0.65 opacity floor** (≥ 6:1 on every dark surface).
- Decorative gold is no longer used as text or as a data series; `--c-gold-ink` and
  `--c-chart-2` carry those roles.

---

## 3. Typography hierarchy

| Level | Treatment |
| --- | --- |
| H1 | display face, 600, tracking −0.04em, line-height 1.02, deep green |
| H2 | tracking −0.032em, line-height 1.06, deep green |
| H3 | tracking −0.022em, line-height 1.2, deep green |
| H4 | inherits heading colour; used for card titles at 0.94–1.05rem |
| Body | charcoal, 0.93–1rem, line-height 1.65–1.7, `max-w-xl` on section intros |
| Supporting | 0.74–0.84rem, `--c-faint`, line-height relaxed |
| Eyebrow | **tinted chip**: `--c-accent-soft` background, accent text, 0.66rem, 0.16em tracking, dot marker |
| Stats | display face at 1.85–2.1rem in `--c-accent`, label in heading colour below |
| `strong`/`b` | now explicitly heading colour, so inline emphasis separates from body copy |
| Pagination/guides | unchanged — reference content keeps its depth |

The eyebrow chip is the single biggest scannability change: every section now opens with the same
recognisable label treatment, and the dark variant uses a translucent mint chip (`.eyebrow-invert`).

---

## 4. Shared components redesigned

| Component | Change |
| --- | --- |
| `body` / `h1–h4` / `strong` base rules | Heading colour separated from body colour; per-level tracking and line-height |
| `.eyebrow` | Plain uppercase → tinted pill with dot marker + accent text (light and inverted variants) |
| `SectionHeading` | Description constrained to `max-w-xl` at 1.65 line-height in the supporting colour |
| `StatsBand` | Numerals in accent colour at a larger size; label in heading colour; detail at /60 on dark |
| `VerifiedKpiStrip` | Numerals moved to accent colour |
| `Accordion` | Question in heading colour and slightly bolder, turns accent when open; answer sits behind a 2px accent left rail in body colour at 1.7 line-height; open indicator uses the accent |
| `PlatformDirectory` | (from the previous pass) search counts, hidden items stay in the DOM |
| Pricing plan cards | Price figures in accent (`text-accent`, `text-mint` on the featured dark card); "Best value" badge uses ink on gold (8.9:1); dark-card supporting text raised to /75–/80 |
| Pricing `Cell` | Explicit "Not included" label + `sr-only` text for included cells |
| `Dashboard` | Chart series use `--c-chart-2` and `--c-clay` (both pass 3:1 non-text) instead of decorative gold |

---

## 5. Pages checked against the new system

`/` · `/about` · `/why-trupaid` · `/how-it-works` · `/switching-to-trupaid` · `/pricing` ·
`/services` + all 11 service pages · `/specialties` + 24 specialty pages · `/integrations` ·
`/security` · `/locations` · `/case-studies` · `/resources` · `/guides` · `/provider-resources` ·
`/blog` + articles · `/faq` · `/roi-calculator` · `/patient-helpdesk` · `/contact` ·
`/request-billing-review` · `/request-consultation` · `/thank-you` · legal pages · `/admin`.
Because the palette and typography live in tokens and base rules, every route inherits them; the
browser audit confirms 70 pages return 200 with unchanged metadata.

Homepage-specific effects: eyebrow chips on every section, accent numerals in the verified-facts
strip, heading/body separation throughout, accent highlight on the hero's final word.

---

## 6. Accessibility & contrast results

`npm run contrast:audit` — **all 46 token pairings meet WCAG 2.2 AA** (23 light + 23 dark).

| Check | Result |
| --- | --- |
| Headings ≥ 7:1 on all three surfaces (both themes) | ✅ 13.9–17.6:1 |
| Body ≥ 4.5:1 (both themes) | ✅ 9.5–14.2:1 |
| Labels/metadata ≥ 4.5:1 (both themes) | ✅ 4.56–7.14:1 |
| Accent text ≥ 4.5:1 incl. on `--c-accent-soft` | ✅ 6.6–7.7:1 |
| Error/negative ≥ 4.5:1 | ✅ 5.4–6.8:1 |
| Chart series ≥ 3:1 non-text | ✅ 4.27–7.39:1 (light), 6.8–9.8:1 (dark) |
| Text on dark bands ≥ 7:1 | ✅ 14.2–17.4:1 |
| Information by colour alone | Removed earlier: "Not included" text, `sr-only` labels, icon + label for deltas |
| Reduced motion, focus rings, skip link, keyboard menus | Unchanged and still verified by the browser suites |

**Automated browser-based contrast scanning (axe/puppeteer-axe) was not run** — the checks above are
token-level calculations plus computed-style verification in Chrome. A full-page axe pass is still
worth doing in a CI browser.

---

## 7. Functional, responsive and SEO verification

| Gate | Result |
| --- | --- |
| `next typegen` · `tsc --noEmit` · `eslint .` | ✅ 0 errors |
| `npm run build` | ✅ |
| `build_and_start` healthcheck | ✅ `status: healthy` |
| `npm run contrast:audit` | ✅ 46/46 pairings |
| `npm run content:test` | ✅ 16 passed, 1 warning (thin-content review), 0 failed |
| `npm run exit:test` | ✅ 12/12 |
| `scripts/seo-audit.ts --live … --test` | ✅ 70 pages, 0 critical, 0 warnings (unique titles, descriptions, canonicals, OG title/description/URL per page) |
| `scripts/experience-browser-test.cjs` | ✅ 16/16 — charts, tabs (click + arrow keys), calculator, FAQ, **no horizontal overflow at 360/390/768/1024/1440/1920**, no console errors |
| `scripts/ui-browser-test.cjs` | ✅ 22/22 — megamenu hover intent, keyboard Escape + focus return, a11y panel, mobile drawer, glass surfaces, dashboard interactions |
| `scripts/exit-intent-browser-test.cjs` | ✅ 19/19 — two-stage sequence, cooldown, conversion suppression, reduced motion, mobile |
| `scripts/check-assets.mjs` | ✅ every referenced image exists and has a remote fallback |

Verified in Chrome that computed colours are now distinct:
`body rgb(51,65,59)` · `h1/h2 rgb(5,38,28)` · `eyebrow rgb(16,96,74)` on `rgb(234,243,236)` ·
secondary paragraph `rgb(97,113,106)`.

---

## 8. Files changed

**Modified — global design system**
- `src/app/globals.css` — token ladder (light + dark), `--c-body`/`--c-accent`/`--c-accent-soft`/`--c-chart-2`/status tokens, `@theme inline` mapping, base heading/body/strong rules, eyebrow chip, `.lead` colour
- `src/app/layout.tsx` — `body` class `text-heading` → `text-body` (the root-cause fix)

**Modified — shared components**
- `src/components/sections.tsx` (SectionHeading measure + colour, StatsBand accent numerals)
- `src/components/dashboard.tsx` (verified KPI accent numerals, chart series tokens)
- `src/components/ui/accordion.tsx` (question/answer hierarchy, accent rail, open state)

**Modified — pages / data**
- `src/app/pricing/page.tsx` (accent price figures, badge contrast, dark-card text)
- `src/app/site-footer.tsx`, `src/app/about/page.tsx` (disclaimer contrast)
- 33 files — `text-heading/20–/60` → `text-faint`; 9 files — `text-on-dark/40–/55` → `/65`

**New — QA**
- `scripts/contrast-audit.ts` — parses tokens from `globals.css`, asserts WCAG AA for 46 pairings, exits 1 on failure
- `package.json` — `contrast:audit` script, added to `verify`
- `.github/workflows/content-regression.yml` — contrast audit step before the content tests
- `reports/experience/colour-hero.png`, `colour-dashboard.png`, `colour-who.png` — rendered evidence

**Dependencies added:** none at runtime (`puppeteer-core` remains a devDependency for the QA
scripts only).

---

## 9. Remaining issues / recommendations

1. **Full-page axe scan** in CI is the one accessibility check still outstanding; token-level
   contrast is verified but a page-level automated scan would catch nits like focus-ring contrast
   on tinted surfaces.
2. **Lighthouse / Core Web Vitals numbers** still need a browser-based run; the colour changes
   added no assets, no fonts and no JavaScript, so they should be performance-neutral.
3. **A few decorative separators** (`text-heading/20` "|" glyphs, chevron icons) intentionally stay
   light — they are non-informational glyphs, not text.
4. **Illustrative-data labels** remain on every sample metric; the palette work did not touch
   copy or claims, and no business fact, URL, canonical or contact detail was modified
   (`info@trupaidbilling.com` unchanged).
