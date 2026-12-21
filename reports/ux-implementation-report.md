# UX & visual hierarchy implementation report

Date: 2026-02-14 · Status: implemented and verified in the existing codebase. No framework, URL,
database or dependency change (one QA-only devDependency added, see §Technical).

## 1. Homepage — new order and what changed

| # | Section | Status | What changed |
| --- | --- | --- | --- |
| 1 | Hero | Retained | Unchanged headline, CTA pair and glass dashboard card; trust badges row kept compact |
| 2 | Revenue dashboard | Simplified | Full-width clean dashboard; explanatory side-card removed; **verified-facts strip moved out** |
| 3 | Who we are | Shortened | One 25-word intro + **three one-line differentiators** + `VerifiedKpiStrip` under it |
| 4 | Services | Deduplicated | Interactive explorer only (was explorer **+** duplicate 6-card grid); one sentence of context |
| 5 | Why TruPaid | Rewritten | Six compact cards with one-line descriptions, single CTA, two supporting links; metrics row and side panel removed |
| 6 | Revenue-cycle workflow | New | `RevenueWorkflow` — eight selectable stages, owner label, one sentence, service link |
| 7 | Specialties | Retained | 8 specialty cards + directory link |
| 8 | Reporting & results | Shortened | Shorter intro; three baseline → measure → review cards retained |
| 9 | Billing model comparison | **Moved to `/pricing`** | Homepage no longer repeats pricing detail |
| 10 | Calculator | Retained | Shorter intro copy; assumptions link kept |
| 11 | Insights | Retained | Three article cards |
| 12 | FAQ | Trimmed | 5 questions (was 6) + link to the full FAQ |
| 13 | Final CTA | Retained | One conversion band |

Homepage: **1,875 → 1,490 words** (−21%) and **11,099px → ~9,900px** tall, with no section removed
of substance — two duplicates and two relocated blocks accounted for the reduction.

## 2. Other pages

| Page | Change |
| --- | --- |
| `/why-trupaid` | Values as a one-line list; four commitment cards; claims split into "What we do" / "What we do not claim"; shorter hero description |
| `/pricing` | Comparison table is now explicit (`Not included` labels, `sr-only` checkmark text, `scope` on headers); the billing-model comparison now lives here |
| `/how-it-works` | Requirements checklist behind a `<details>` disclosure; integrations band condensed with a link to `/integrations` |
| `/integrations` | New searchable, categorised `PlatformDirectory`; trademark note restructured into short lines |
| `/security` | Eight controls grouped under four headings with dividers |
| `/specialties` | Cards reduced to name, tagline, description and one "Common leak:" line |
| `/services/denial-management-appeals` | Overview paragraph trimmed (61 → 52 words) |
| 27 routes | Metadata unified through `buildMetadata()` — unique `og:title` / `og:description` / `og:url` / `og:image` per page |

## 3. Visual components added or redesigned

- **`RevenueWorkflow`** (`src/components/workflow.tsx`) — eight-stage interactive rail (2/4-column
  responsive grid). Each stage: number, name, owner label, one sentence, link to the service that
  covers it. Stage names and owners are in the DOM without interaction, so the process remains
  crawlable. `aria-pressed` per stage; reduced-motion respected.
- **`PlatformDirectory`** (`src/components/platform-directory.tsx`) — search input with a live
  "N platforms shown" region; cards show "x of y" counts; non-matching items are hidden visually but
  remain in the markup. Empty state suggests asking us.
- **Pricing `Cell`** — replaced the 20%-opacity dash with an explicit `Not included` label plus
  screen-reader text for included items.
- **Security sections** — four grouped bands rather than one 8-card grid.

## 4. Content simplification rules applied

- Section pattern: eyebrow → benefit heading → **one** short paragraph → a small set of cards → at
  most one CTA.
- Paragraph targets: hero 15–30 words, card 15–25, section intro 20–45, supporting 30–60. Measured
  result: **0 paragraphs over 55 words on any marketing page** (was 2).
- Bullets reduced to 3 per service tab (was 4) and 3 in "who we are" (was 4).
- Repetition resolved: services (homepage), why (homepage vs `/why-trupaid`), integrations
  (`/how-it-works` vs `/integrations`), pricing/comparison (moved), reporting copy (trimmed).
- Progressive disclosure: onboarding requirements checklist (`<details>`), remaining FAQ answers,
  full platform list on `/integrations`, pricing assumptions.
- **Depth kept:** `/guides` (1,444 words), `/faq`, glossary, blog articles and legal pages were not
  shortened.

## 5. Technical changes

| Area | Change |
| --- | --- |
| `src/lib/seo.ts` | `buildMetadata()` now also emits a **preview noindex** (Vercel `preview`/`development`), so preview URLs cannot compete with the production canonical. Production remains `index, follow` |
| `src/app/thank-you` | `noindex: true` restored after the metadata migration (it had inadvertently become indexable) |
| 27 page files | `metadata` exports converted to `buildMetadata({ title, description, path })` — unique OG title/description/URL/image per route |
| `scripts/seo-audit.ts` | Crawl now records `og:title`, `og:description`, `og:url`; critical findings for missing OG fields, `og:url` ≠ canonical, or an OG value shared across pages |
| `src/lib/content.ts` | Added `short` to the six differentiators and five values (used by compact layouts) |
| `src/lib/company.ts` | Added `group` to the eight security pillars |
| `src/app/pricing` | Model comparison imported; table made explicit and screen-reader labelled |
| `package.json` | `puppeteer-core` added as a **devDependency** for the browser QA scripts only (not shipped, not bundled) |

No runtime dependency was added; no chart or animation library was introduced (charts remain
hand-built SVG).

## 6. Deliverables

`reports/ux-content-audit.md` · `reports/ux-implementation-report.md` · `reports/content-changes.md`
· `reports/seo-regression-report.md` · `reports/qa-test-report.md`
