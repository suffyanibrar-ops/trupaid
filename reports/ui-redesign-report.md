# Visual experience & UI/UX redesign — implementation report

Date: 2026-02-14 · Site: TruPaid Billing · Implemented in the existing Next.js 16 / React 19 /
Tailwind v4 codebase. No framework change, no URL change, no runtime dependency added.

---

## 1. Audit — what existed and what was wrong

| Area | State found | Problem |
| --- | --- | --- |
| **Icon registry** | `lucide-react` installed; `Icon` component with ~85 names, but **duplicated entries** and three services sharing another service's glyph (`financial-reporting` and `patient-helpdesk` reused `LineChart`/`Headset`; `ar-management` reused `PhoneCall`) | No single source of truth for service icons; identical icons for different services |
| **Header** | Solid `bg-cream` sticky bar, full-bleed, no blur; scroll only changed the background | Looked like an ordinary website header, not a premium product |
| **Services mega menu** | Text link + arrow, single/two-column list, 264–420px wide | "Too basic for the brand" — no icons, no descriptions, no grouping hierarchy |
| **Accessibility panel** | 6 controls as radio-style pill buttons + long helper paragraphs; labelled "Display settings" | Text-heavy, appeared to be instructions rather than controls |
| **Footer** | 4 columns, plain text links, small logo, no wordmark | Not the brand statement the brief asks for; services links had no icons |
| **Service page heroes** | Generic "program snapshot" card (3 metrics + chips) | Same card on all 11 services — no visual explanation of what that service *does* |
| **Other heroes** | Good asides on most pages; how-it-works timeline was numbered text | Missing icons; heroes relied on text |
| **Icons in content** | Sparse — many lists were text-only | Sections relied on reading rather than scanning |

---

## 2. Iconography system

**One library (Lucide), one stroke weight (`1.8`), three container sizes.**

`src/components/icon.tsx` was rebuilt:

- Removed duplicate registry entries (85 → 89 unique names, no repeats).
- Added the missing Lucide icons: `ShieldAlert`, `ChartColumnIncreasing`, `ChartNoAxesCombined`, `LockKeyhole`, `ChartPie`, `Files`, `CreditCard`, `CalendarCheck`, `Workflow`, `MessageCircle`, `MapPin`, `RotateCcw`, `Type`, `Contrast`, `Link2`, `BookOpen`, `Accessibility`, `ClipboardCheck`, `CircleAlert`, `Info`.
- **`serviceIcons` map** — the single source of truth, used by the mega menu, cards, footer, service pages and related links:

| Service | Icon |
| --- | --- |
| Medical Billing & RCM | `ReceiptText` |
| Credentialing & Enrollment | `BadgeCheck` |
| Medical Coding | `FileCheck2` |
| Charge & Payment Posting | `Wallet` |
| A/R Follow-Up | `PhoneCall` |
| Financial Reporting | `ChartNoAxesCombined` |
| Patient Helpdesk | `Headset` |
| Denial Management & Appeals | `ShieldAlert` |
| A/R Management | `ChartColumnIncreasing` |
| Eligibility & Benefits | `ShieldCheck` |
| Prior Authorization | `ClipboardCheck` |

  The `icon` field on each service in `content.ts` was aligned to this map so the same glyph
  appears everywhere.
- **`IconBadge`** — a shared container with three sizes (`sm` 28px, `md` 36px, `lg` 44px) and four
  tones (`mint`, `evergreen`, `outline`, `soft`), so sections vary emphasis without inventing new styling.
- Decorative icons are `aria-hidden`; interactive icon-only buttons carry `aria-label`.

**Where icons now appear:** mega menu (11 services), mobile drawer, service cards, pricing plan
headers, FAQ stage groups, footer columns and every footer link, contact channels, hero timelines
(how-it-works), service hero visuals, and the accessibility panel.

---

## 3. Glassmorphism header

`src/components/site-header.tsx` rewritten around a **floating glass bar**:

- Sticky wrapper with `px/pt` spacing; the bar is a rounded (`1.25rem`) `.glass-header` surface
  (`backdrop-filter: blur(22px) saturate(160%)`, translucent paper background, hairline border,
  soft shadow).
- **Scroll-aware:** at the top the bar is more transparent and shadowless; after 12px of scroll it
  gains opacity (`0.7 → 0.9`), an `is-scrolled` shadow and reduces height `64/68px → 56px`,
  transitioned in 300ms.
- **Fallbacks:** `@supports not (backdrop-filter)` → opaque `--c-paper`; `data-contrast="high"` →
  opaque `--c-surface2` with blur removed; `data-motion="reduced"` → transitions disabled.
- Accessibility: same hint-context nav roles, `aria-expanded`/`aria-controls`, Escape closes and
  returns focus, click-outside closes (pointerdown outside the nav), hover intent (open
  immediately, 240ms close delay), continuous hover area via `top-full + pt-2`.
- Mobile: same drawer, now with **icon badges in every submenu row** and the section renamed
  "Accessibility" (theme + panel) at the bottom.

---

## 4. Services mega menu

Now a **3-column, icon-led panel (680px)** with a header and footer:

- Header: **"Our services"** + *"Complete revenue cycle support, delivered by one accountable team."*
- Each of the **11 services**: tinted `IconBadge`, title, one-line description, and an arrow that
  only appears on hover/focus.
- Footer: **"Explore all services →"** and a **"Request a Billing Review"** pill.
- Same treatment for Specialties (520px), Why TruPaid (460px) and Resources (420px), each with
  group icons.
- **Panels are always in the DOM** (hidden with `visibility`, `pointer-events: none`) so all 11
  service links and descriptions are in the server-rendered HTML — verified **11/11 blurbs present**.

---

## 5. Accessibility panel — simplified and genuinely functional

Rewritten in `src/components/preferences.tsx` as a **compact control panel** (≈300px, ~134
characters of copy in the default view — no instruction paragraphs):

| Control | Mechanism | Verified |
| --- | --- | --- |
| **Text size − / +** | 100% → 112% → 124% root font size | 16px → 17.5px measured in Chrome |
| **High contrast** switch | sets `data-contrast="high"` (darker text, stronger borders, no translucency) | `data-contrast=high` |
| **Highlight links** switch | sets `data-links="underline"` | `data-links=underline` |
| **Readable font** switch | sets `data-font="readable"` (Verdana/Segoe UI stack, tracking reset) | computed family = `Verdana, "Segoe UI", …` |
| **Reduce motion** switch | sets `data-motion="reduced"` (drives every animation component) | existing motion tests still pass |
| **Reset settings** | restores all defaults | `{contrast:default, links:default, font:default}` |
| **More options and information** (collapsed) | colour theme (light/dark/system) + relaxed line spacing + explanation + link to the statement | expandable |

All switches are real `role="switch"` controls with `aria-checked`; preferences persist in
`localStorage`, are applied pre-paint by the existing bootstrap script, and are keyboard/pointer
operable. Escape closes, focus returns to the trigger, outside click closes.

---

## 6. Footer — five columns plus oversized wordmark

`src/components/site-footer.tsx` rewritten on the existing `--c-ink` deep background:

1. **Brand** — logo, one-line description ("Your accountable partner for medical billing, coding,
   credentialing and revenue cycle management."), phone/email/address with icons, three trust
   indicators, social links.
2. **Services** — all **11** services, each with its central icon.
3. **Company** — About, Why TruPaid, How it works, Specialties, Case studies, Integrations,
   Security & HIPAA, Locations (all existing routes, each with an icon).
4. **Resources** — Blog, Guides, Provider resources, FAQ, ROI calculator, Patient helpdesk.
5. **Contact** — icon cards for phone and email, a gold "Request a Billing Review" button, and the
   newsletter form.

**Oversized wordmark:** `TRUPAID` rendered as an oversized fluid display word
(`clamp(3rem, 17.4vw, 16rem)`, tracking −0.055em, weight 700) with a low-opacity gradient text
treatment, `aria-hidden`, `white-space: nowrap`, `user-select: none`. Measured **350px wide inside
a 390px viewport** — no overflow. `@supports` fallback for browsers without `background-clip: text`.

**Legal strip** below: copyright, Privacy Policy, Terms of Service, HIPAA Privacy, Accessibility
Statement, Sitemap, plus the illustrative-data disclaimer at AA contrast.

---

## 7. Page-specific hero visuals

New `src/components/service-visuals.tsx` — a purpose-built panel for **each of the 11 services**,
all labelled **"Illustrative sample"** (or "Fictional sample") and built from plain HTML/CSS plus
the existing SVG chart primitives (no new dependency, readable without JavaScript):

| Service | Hero visual |
| --- | --- |
| Medical Billing & RCM | Claim journey — 6-stage flow (visit → eligibility → coding → submission → posting → follow-up) |
| Credentialing & Enrollment | Enrollment tracker — 6-step timeline with Complete / In review / Pending states |
| Medical Coding | Coding workspace — 4-step review flow + reviewed-check tags |
| Charge & Payment Posting | Payment reconciliation — 3 KPIs and 3 progress bars (variances flagged) |
| A/R Follow-Up | Follow-up queue — ageing buckets as progress bars + next-action note |
| Financial Reporting | Monthly reporting — 3 KPIs + denial-trend and ageing mini panels |
| Patient Helpdesk | Support queues — statement / payment / insurance / callback rows with status (fictional) |
| Denial Management & Appeals | Denial resolution — 6-step timeline from denial received to resolution |
| A/R Management | A/R analytics — ageing bar chart with priority note |
| Eligibility & Benefits | Verification result — coverage, dates, copay, deductible, coinsurance, auth (fictional) |
| Prior Authorization | Authorization tracking — 4-step timeline with unit/expiry note |

Below each visual sits a compact **program snapshot** strip (metrics + ideal-for chips) with the
service icon — replacing the generic card that was previously identical on every page.

Other hero improvements: the how-it-works onboarding timeline now uses per-step icons
(`Handshake`, `Plug`, `Send`, `Workflow`); contact channels, pricing plan headers and FAQ stage
groups gained icons; every inner-page aside keeps the glass surface from the previous pass.

---

## 8. Content sections & iconography rollout

- **Service cards** now use the shared `IconBadge` (tone shifts to evergreen on hover).
- **Pricing plan headers** carry `FileText` / `Workflow` / `Building2` icons.
- **FAQ stage groups** carry `MessageCircleQuestion`, `ShieldAlert`, `ListChecks`, `Users`,
  `Workflow`, `ChartNoAxesCombined`.
- **Security** controls already grouped and icon-led (previous pass).
- Icons were **not** added to bullet lists or every sentence — they mark services, navigation,
  channels, stages and controls only.

---

## 9. Responsive & accessibility verification

| Check | Result |
| --- | --- |
| Horizontal overflow at 360 / 390 / 768 / 1024 / 1440 / 1920 on `/`, a service page, `/pricing`, `/faq` | ✅ none |
| Footer wordmark on 390px viewport | ✅ 350px wide, page scrollWidth 390 |
| UI browser suite (`scripts/ui-browser-test.cjs`) | ✅ **24/24** — mega menu hover intent, gap-crossing, pointer dip, close-on-leave, Enter opens, Escape closes + focus return, 11 icon-led services, dashboard, 6 accessibility controls + reset, drawer, glass |
| Experience suite | ✅ 16/16 (charts, tabs, calculator, FAQ, overflow, no console errors) |
| Exit-intent suite | ✅ 19/19 |
| Contrast audit | ✅ 46/46 token pairings meet WCAG 2.2 AA |
| Content tests · exit state machine · assets | ✅ 16/16 · 12/12 · ✅ |
| Live SEO gate (70 pages) | ✅ 0 critical, 0 warnings — titles, descriptions, canonicals, OG unchanged |
| Typegen · `tsc --noEmit` · `eslint .` · `npm run build` · healthcheck | ✅ all pass |

Icon-only buttons carry accessible names; decorative icons are `aria-hidden`; mega menu panels
support Escape/click-outside/focus return; the accessibility panel uses `role="switch"` and
`aria-checked`; reduced-motion disables header transitions.

---

## 10. Files

**New**
- `src/components/service-visuals.tsx` — 11 page-specific hero visuals + `SnapshotStrip`

**Rewritten**
- `src/components/icon.tsx` — clean registry, `ICON_STROKE`, `serviceIcons`, `serviceIcon()`, `IconBadge`
- `src/components/site-header.tsx` — glass header, icon-led mega menus (SSR-visible), icon mobile drawer
- `src/components/preferences.tsx` — compact accessibility panel, 3-step text scale, readable font, reset, collapsed "More options"
- `src/components/site-footer.tsx` — 5-column footer, icons, contact cards, oversized `TRUPAID` wordmark, legal strip

**Modified**
- `src/lib/content.ts` — service icons aligned to the central map
- `src/app/services/[slug]/page.tsx` — hero visual + snapshot strip
- `src/components/sections.tsx` — service cards use `IconBadge`
- `src/app/pricing/page.tsx` — plan header icons
- `src/app/faq/page.tsx` — stage group icons
- `src/app/how-it-works/page.tsx` — timeline step icons
- `src/app/globals.css` — `.glass-header` (+ dark, high-contrast, no-backdrop-filter, reduced-motion variants), `.footer-wordmark`, `html[data-font="readable"]` rules
- `scripts/ui-browser-test.cjs` — assertions for the new panel, mega menu and hidden-panel semantics

**Dependencies added:** none (Lucide was already installed; charts remain hand-built SVG).

---

## 11. Remaining items

1. **Other page heroes** (pricing, specialties, security, integrations, case studies, FAQ,
   locations, guides, resources) keep their existing asides with the glass surface and icons — they
   were already purpose-specific; a bespoke visualization for each would be a larger design pass.
2. **Shortcut from the mega menu for `Services`**: the "Explore all services" link now appears in the
   panel footer; the old keyboard shortcut hint text was removed intentionally.
3. **Axe / Lighthouse** still need a browser-based CI run; the assertion suites above run headless
   Chrome but are not full accessibility scanners.
4. The header is in normal flow (sticky, not fixed) so it never overlaps content; on very short
   viewports the collapsed height is 56px.
