# High-quality imagery added across the website

Date: 2026-02-14 · Implemented in the existing Next.js codebase. No runtime dependency added;
every image is local, optimised and registered with a remote fallback.

---

## 1. Audit — where the site had no photography

Before this pass, only **9 of 32 routes** rendered a photograph:

`/` · `/about` · `/why-trupaid` · `/contact` · `/request-consultation` · `/specialties/[slug]` ·
`/blog` · `/blog/[slug]` · `/request-billing-review`

Everything else — services, service detail pages, specialties directory, how-it-works, security,
integrations, pricing, FAQ, guides, resources, provider resources, case studies, locations,
switching, ROI calculator, patient helpdesk — was text, icons and data panels only.

Two further problems:

- **Specialty heroes reused the same 15 photos across 24 pages** — three pages shared
  `provider-consult` and `workspace`, two shared `doctor-tablet`, `doctor-patient`,
  `meeting`, `specialist`, `physician-portrait` and `clinic-interior`.
- **Service pages had no photography at all** — only the program-snapshot data card.

---

## 2. What was added

### 12 new photographs (locally stored, optimised)

| File | Subject | Size |
| --- | --- | --- |
| `team-collab.jpg` | Team working through documents together | 106 KB |
| `claim-review.jpg` | Specialist reviewing a claim at a workstation | 103 KB |
| `billing-team.jpg` | Billing team collaborating at a hospital workstation | 104 KB |
| `analysis-desk.jpg` | Analyst reviewing charts and notes beside a laptop | 117 KB |
| `analytics-meeting.jpg` | Professionals comparing performance charts | 103 KB |
| `charts-desk.jpg` | Desk with laptop and printed reports | 116 KB |
| `clinic-consult.jpg` | Physician consulting a patient in a modern clinic | 96 KB |
| `patient-visit.jpg` | Practitioner consulting a patient in a bright room | 85 KB |
| `doctor-docs.jpg` | Clinician completing documentation | 87 KB |
| `clinic-reception.jpg` | Care team in discussion at a reception desk | 80 KB |
| `care-team-wide.jpg` | Clinicians and nurses collaborating at a practice | 105 KB |
| `consult-room.jpg` | Doctor and patient in a positive consultation | 103 KB |

Each was re-encoded with `sharp` to **1400px wide, mozjpeg quality 82, progressive** — averaging
**~100 KB** (1.2 MB total for 12 images). The library is now **28 photographs, 2.8 MB** total.
All 12 are registered in `src/lib/assets.ts` with a remote Pexels fallback URL, so a deployment
that loses binary files still shows every image.

### New reusable component — `src/components/image-band.tsx`

- **`ImageBand`** — a wide editorial photograph with a **glass caption** carrying the point of the
  image: eyebrow with icon, headline, one-sentence caption, up to three chips and a link. A
  gradient scrim guarantees the glass has a stable backdrop. Caption is capped at `34rem` on the
  left so the photograph stays visible.
- **`MediaSplit`** — photograph beside a short checklist with an optional link (available for
  future use).
- Both render real `<img loading="lazy">` with descriptive alt text, decorative overlays are
  `aria-hidden`, and the caption uses the AA-verified glass surface.

---

## 3. Where imagery now appears

### Editorial image bands (18 pages)

Each band is **page-specific** — the photograph, headline, caption, chips and link were written for
that page rather than reused:

| Page | Band subject |
| --- | --- |
| `/` | "Every engagement starts with a look at your own numbers" — team with documents |
| `/services` | "One accountable team per practice — not a shared queue" |
| `/services/[slug]` (11 pages) | Per-service photo + "delivered by one accountable team" + that service's tagline and ideal-for chips |
| `/specialties` | "Your team is assigned with specialty context from day one" |
| `/how-it-works` | "Most practices are live on new claims within a week" |
| `/security` | "A signed business associate agreement before access is granted" — clean workspace |
| `/integrations` | "We adapt to the platform you already run" |
| `/pricing` | "A percentage of collections — or a scoped project fee" |
| `/faq` | "Ask a revenue specialist directly" |
| `/guides` | "Where to verify the regulatory and coding facts" |
| `/resources` | "Read first, talk later — the choice is yours" |
| `/provider-resources` | "Eight documents make onboarding quick" |
| `/case-studies` | "A sample report pack, on request" |
| `/locations` | "Based in Connecticut. Working with providers in all 50 states." |
| `/request-billing-review` | "Helpful, but not mandatory" (what to prepare) |
| `/switching-to-trupaid` | "The old A/R is where transitions leak" |
| `/roi-calculator` | "Replace the assumptions with your own data" |
| `/patient-helpdesk` | "Billing questions answered by a trained human" |

### Specialty heroes — now unique per specialty

All **24** specialty pages previously shared 15 photos. Each now has its **own distinct image**
(24 unique files, 0 duplicates) — e.g. Cardiology → `doctor-tablet`, Orthopedics →
`doctor-patient`, Dermatology → `clinic-consult`, Mental health → `care-team`,
Endocrinology → `doctor-docs`, Urology → `charts-desk`.

### Service pages — two visual layers per page

1. **Hero panel** — the purpose-built workflow/data visualization (claim journey, enrollment
   tracker, denial resolution timeline, A/R analytics, etc.) added in the previous pass.
2. **Image band** — a service-specific photograph with tagline and ideal-for chips before the CTA.

---

## 4. Quality, performance and accessibility

- **Local only** — no hot-linked images; every file ships in `public/images` and has a remote
  fallback registered for binary-less deployments.
- **Lazy-loaded** — all bands use `loading="lazy"`; the hero photo stays eager so LCP is unaffected.
- **Fixed dimensions** — `Photo` renders at a fixed height per variant (`sm` 240/300px, `md`
  320/420px, `lg` 380/480px), so no layout shift when the image loads.
- **~100 KB each** at 1400px, progressive, mozified — one image per page band, not a gallery.
- **Descriptive alt text** on every photo; overlays and scrims are `aria-hidden`; captions use the
  glass surface that was verified at AA contrast in both themes.
- **Dark mode** — bands and captions use the same tokens; scrims use `--color-ink`.
- Every image is Pexels-licensed stock (no AI-generated people, no fake dashboards, no fake
  offices, no patient information).

---

## 5. Verification

| Gate | Result |
| --- | --- |
| `node scripts/check-assets.mjs` | ✅ 32 referenced, 28 images + 4 brand on disk, **0 missing, 0 without remote fallback, 0 unused** |
| Image bands rendered (server HTML) | ✅ **18/18** pages carry a `figcaption` band, **11/11** service pages include the per-service photo |
| Specialty image uniqueness | ✅ 24 images, 24 unique, **0 duplicates** (was 15 photos across 24 pages) |
| Horizontal overflow | ✅ none at 360 / 390 / 768 / 1024 / 1440 / 1920 across `/`, `/services`, `/specialties/cardiology`, `/security`, `/pricing`, `/patient-helpdesk` |
| Experience browser suite | ✅ 16/16 (charts, tabs, calculator, FAQ, overflow, no console errors) |
| UI browser suite | ✅ 24/24 (mega menu, accessibility panel, glass surfaces, drawer) |
| Exit-intent suite · exit state machine | ✅ 19/19 · 12/12 |
| Contrast audit | ✅ 46/46 token pairings meet WCAG 2.2 AA |
| Content tests · live SEO gate | ✅ 16/16 · 70 pages, **0 critical, 0 warnings** |
| Typegen · `tsc --noEmit` · `eslint .` · build · healthcheck | ✅ all pass |

Verified in Chrome that the bands render correctly on desktop (1440) and mobile (390), and that
the images are below the fold with lazy loading.

---

## 6. Files

**New**
- `public/images/` — 12 new JPEGs (`team-collab`, `claim-review`, `billing-team`, `analysis-desk`,
  `analytics-meeting`, `charts-desk`, `clinic-consult`, `patient-visit`, `doctor-docs`,
  `clinic-reception`, `care-team-wide`, `consult-room`)
- `src/components/image-band.tsx` — `ImageBand`, `MediaSplit`

**Modified**
- `src/lib/assets.ts` — 12 manifest entries with remote fallbacks
- `src/lib/content.ts` — `images` map extended (12 keys); `Service.image` field + a photo per service
- `src/lib/specialties.ts` — 24 distinct hero images (was 15 shared across 24)
- 18 page files — one page-specific `ImageBand` before the closing CTA
- `src/app/services/[slug]/page.tsx` — band driven by `service.image`
- `reports/experience/img-services.png`, `img-specialty.png`, `img-howitworks.png`,
  `img-security.png`, `img-band-mobile.png` — rendered evidence

**Dependencies added:** none (images optimised with the `sharp` already present via Next).
