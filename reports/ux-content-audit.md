# UX & content density audit — before implementation

Date: 2026-02-14 · Site: TruPaid Billing · Method: source review of every route plus a headless
Chrome pass measuring rendered words, page height, paragraph length and CTA count at 1440px.

## Stack found (unchanged)

Next.js 16 App Router · React 19 · TypeScript · Tailwind v4 with semantic light/dark tokens ·
Drizzle + PostgreSQL · Framer Motion for component interaction · GSAP ScrollTrigger for one scroll
sequence · Lenis smooth scroll · hand-built SVG charts (no chart library) · first-party analytics ·
`/admin` owner console. 69 registry routes (68 indexable).

## Measured baseline

| Route | Words | Page height | Paragraphs >55 words | CTA links |
| --- | --- | --- | --- | --- |
| `/` | 1,875 | 11,099px | 0 | 4 |
| `/guides` | 1,444 | 6,413px | 0 | 2 |
| `/specialties` | 1,289 | 6,874px | 0 | 2 |
| `/faq` | 1,026 | 7,516px | 0 | 0 |
| `/services` | 953 | 7,095px | 0 | 3 |
| `/how-it-works` | 939 | 7,387px | 0 | 2 |
| `/pricing` | 872 | 6,787px | 0 | 3 |
| `/why-trupaid` | 633 | 4,852px | 0 | 2 |
| `/security` | 620 | 4,899px | 0 | 0 |
| `/services/denial-management-appeals` | 659 | 5,180px | 1 | 2 |

The homepage was ~43% longer than the next-longest page and carried four CTAs to the same
destination. Almost every page height was driven by stacked sections rather than by long
paragraphs — the paragraphs themselves were already reasonably tight.

## Findings, by page and section

| # | Page | Section | Problem | Why it hurts usability | Recommendation | Action taken |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `/` | Services | The same six services appeared **twice** — once as the interactive `ServiceExplorer`, again as a `ServiceGrid` card grid directly below | Visitors read duplicate information; the strongest section loses impact | Keep one presentation | Grid removed; explorer retained with a service-directory link |
| 2 | `/` | Revenue overview | A 4-row explanatory card sat beside the dashboard, plus a second KPI strip below | The charts were competing with prose about the charts | Let the charts speak; keep the KPI strip only as a verified-facts row | Explanatory card removed; `VerifiedKpiStrip` moved to its own band under "Who we are" |
| 3 | `/` | Why choose TruPaid | Metrics row + six differentiators + a right-hand image/card column with KPI bars and utility pills | Three visual systems in one section | Six compact cards, one CTA, one supporting link | Rewritten: 3×2 card grid, short one-line descriptions, no panel, no duplicate metrics |
| 4 | `/` | Claims workflow | GSAP reveal section with a long intro paragraph and a 5-stage narrative | Long scroll before the reader sees the whole process | Compact 8-stage interactive rail | New `RevenueWorkflow` component (see §Visual components) |
| 5 | `/` | Billing model | A three-tab comparison with six rows per model | Too much detail for a homepage; belongs with pricing | Move to `/pricing` | Moved to `/pricing`; homepage links across |
| 6 | `/` | Reporting & results | Description ran to two sentences with an internal aside ("until verified and approved for release") | Delays the point | One short sentence | Shortened |
| 7 | `/` | Hero support copy | 24-word paragraph duplicating the "who we are" paragraph | Repeated position statement | Distinct copy per section | Hero keeps the benefit line; who-we-are now has three one-line differentiators |
| 8 | `/why-trupaid` | Aside + values | Five values rendered as full paragraphs inside the hero aside | Made the hero column taller than the headline | Compact list with a one-line gloss each | `short` field added to values data |
| 9 | `/why-trupaid` | What we will never do | Four commitments as an inline checkmark list | Low scannability on a dark, text-heavy page | Four compact cards | Converted to a 2×2 card grid |
| 10 | `/why-trupaid` | What we do and do not claim | Eight statements in one undifferentiated grid of bordered boxes | Reader had to infer which were claims and which were disclaimers | Two headed columns | Split into "What we do" / "What we do not claim" |
| 11 | `/how-it-works` | What we need from you | Eight-item checklist permanently expanded under the onboarding timeline | Pushed the next section far down | Progressive disclosure | `<details>` disclosure (content stays in the DOM and crawlable) |
| 12 | `/how-it-works` | Integrations band | Full 12-platform pill wall, duplicating `/integrations` | Duplicate content across routes | Summary + link | Shows 8 platforms and links to the full directory |
| 13 | `/integrations` | Platform list | Four cards whose chips were a flat wall of names; the full platform list repeated in a footer paragraph | Hard to find a specific system | Searchable, categorised directory | New `PlatformDirectory` component with a search filter, counts and the full list retained in the DOM |
| 14 | `/integrations` | Trademark note | One 65-word paragraph combining the platform list and two caveats | Unscannable block | Short paragraphs in a panel | Restructured into three short lines |
| 15 | `/pricing` | Comparison table | "Not included" was shown as a faint 20%-opacity dash | Ambiguous, and colour-only signalling | Explicit label + screen-reader text | Added `Not included` label, `sr-only` text for checkmarks, `scope` attributes on headers |
| 16 | `/specialties` | Specialty cards | Each card had tagline + description + "We focus on" two-bullet block + CTA | Four text blocks per card, 24 times | One line of challenge, one link | Replaced the bullet block with a single "Common leak:" line |
| 17 | `/security` | Our controls | Eight cards in one undifferentiated 4-column grid | Grouping existed in content but not in design | Group under four headings | Grouped: Agreements & access · Data handling · People · Monitoring & response |
| 18 | `/faq` | Provider section | Duplicated the AEO question set with the older FAQ pool | Redundant answers on one page | Keep the staged inventory; keep the pool for closing questions | Reviewed; staged answers retained as the visible + marked-up set |
| 19 | `/services/denial-management-appeals` | Overview | One 61-word paragraph | Longest remaining paragraph on the site | Trim | Reworded to 52 words without losing meaning |
| 20 | All routes | Metadata | 28 pages exported a plain `metadata` object with **no Open Graph tags** | Every page shared the homepage's `og:title`, `og:description` and `og:image` in social and AI previews | One metadata builder for every route | Converted 27 pages to `buildMetadata()`; `/thank-you` re-marked `noindex`; preview deployments now emit `noindex` |

## Not changed (deliberately)

- **Editorial depth.** `/guides` (1,444 words), `/faq` and blog articles are reference content. Per
  the brief, they keep their depth; density rules apply to marketing pages only.
- **Illustrative-data disclosures.** Every sample metric keeps its label; no wording was shortened
  in a way that could imply real performance data.
- **Verified facts and claims.** Phone, address, hours, "48–72h onboarding", "50 states",
  11 services, 24 specialties — unchanged.
- **URLs, canonicals, sitemaps, JSON-LD.** No path was renamed or removed.
