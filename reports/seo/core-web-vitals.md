# Core Web Vitals & performance — status

Date: 2026-02-14

## Honest status

**No field or lab measurement was taken in this environment.** No browser (Chrome/Lighthouse) was
available in the final sandbox, so no LCP, INP, CLS, TTFB, bundle-size delta or Lighthouse score is
reported. Any number here would be invented, so there are none.

## Why the implementation should be fast (measurable decisions, not claims)

| Decision | Effect |
| --- | --- |
| Mostly static generation; dynamic only where data is needed | HTML is served from the edge/cache; TTFB is not waiting on animation or client JS |
| Fonts embedded in CSS as base64 `@font-face` | No external font request, no build-time file resolution, no FOIT |
| All imagery local, pre-optimised JPEG; explicit width/height on `<img>` | No third-party image hosts; dimensions prevent layout shift |
| Canvas 2D ambient field instead of WebGL | Avoids a ~600 KB three.js/R3F runtime and shader compilation |
| Canvas pauses when hidden/offscreen, DPR capped at 1.5, node count reduced on mobile | Protects INP and battery on low-power devices |
| GSAP + ScrollTrigger limited to one sequence; Framer for small interactions | No competing animation loops |
| Lenis disabled under reduced-motion; single scroll system | No scroll-hijacking, no duplicate rAF loops |
| Animations use `transform`/`opacity` only | No layout thrash |
| Security/cache headers set in `next.config.ts` | `/images` and `/brand` immutable for a year |

## How the owner should measure (10 minutes)

1. `npm run build && npm run start` (or use the deployed URL).
2. Chrome DevTools → Lighthouse, *Mobile* and *Desktop*, on:
   `/`, `/services`, `/services/medical-billing-rcm`, `/specialties/physical-therapy`, `/faq`, `/blog/days-in-ar-benchmarks`.
3. Record LCP, CLS, INP (or TBT as a lab proxy), TTFB and the Performance/Accessibility/Best-Practices/SEO scores.
4. In Search Console → *Core Web Vitals*, compare field data after 28 days. Target: 75% of loads
   "Good" for LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.

## Known risks to check in that measurement

- The base64-embedded fonts inflate `globals.css` (~190 KB raw, ~93 KB gzipped) — expected to be faster
  than a round trip to a font CDN, but verify LCP on a mobile profile.
- The ambient canvas runs only on the homepage hero; confirm INP is unaffected on a throttled CPU.
- The Google Map iframe is deferred until scrolled into view — confirm it does not cause CLS on
  `/locations` and `/contact`.
