# Page/section interaction and motion audit (source-level)

**Status:** In progress; this catalog maps observed implementation patterns, not browser-tested completion. Shared `PageTransition` wraps public routes from `src/app/layout.tsx`. Shared header/footer, mobile action bar, exit-intent, scroll utilities and preferences are global. `Reveal` / `Stagger` are used across many routes. Interactive behaviors listed as present are to be confirmed against keyboard, touch, viewport and reduced-motion in the verification pass.

## Shared interaction primitives

| Surface | Existing source behavior | Acceptance / verification still required |
|---|---|---|
| Site header | Responsive nav, mobile panel, focusable handling and close control (`site-header.tsx`) | Open/close with keyboard, focus return/trap, route transitions, touch; ensure no motion preference barrier. |
| Page transition | Path-keyed opacity/y transition (`motion.tsx`) | Reduced-motion and route announcement/focus behavior. |
| Scroll utilities | Progress bar, back-to-top (`motion.tsx`) | Reduced motion must suppress smooth scroll; button's hidden state must not be focusable. |
| Reveal/stagger | In-view entrance variants (`motion.tsx`) | Ensure content is never visually stranded if JS/observer fails; screen-reader order unchanged. |
| Preferences | Persistent motion/interaction preference UI (`preferences.tsx`) | Verify persistence, keyboard, contrast and interaction with OS reduced-motion. |
| Exit-intent | Dialog-like capture flows (`exit-intent.tsx`) | Focus trap/restore, Escape, no trigger on touch or reduced-motion annoyance, frequency cap, form completion. |
| FAQ | Radix accordion (`ui/accordion.tsx`, `sections.tsx`) | Keyboard and expanded semantics on all FAQ pages. |
| Lead forms | Validation, async submit, status/error/success, duplicate guard and measured conversion (`forms.tsx`) | Mobile keyboard, labels/errors announcements, failed API retries and no PHI. |
| Calculator | ROI calculator controls/results (`roi-calculator/page.tsx`, shared interactive) | Input boundaries, responsive layout and clear estimate caveat. |
| Admin | Tab controls, lead selection/status, article editor and publication controls (`admin-console.tsx`) | Auth gates, failures, keyboard semantics, unsaved changes, no nonfunctional actions. |

## Page-family inventory

The entries below record major section-level patterns found in route scans. They do not claim every individual section has been manually inspected.

| Route(s) | Major sections / interactions found in source | Motion/interaction verification |
|---|---|---|
| `/` | Hero/CTA, service and workflow/story modules, interactive stage selection, lead conversion and shared site chrome | In progress; primary conversion and below-fold sections need viewport + reduced-motion checks. |
| `/about` | Mission/vision, metrics, values, team, compliance, CTA | Reveal-based cards; verify that displayed business claims are substantiated. |
| `/accessibility-statement` | Accessibility statement content | Static reading flow; validate page metadata/heading structure. |
| `/blog`, `/blog/[slug]` | Editorial listing, article body/blocks, related posts, newsletter/CTA | Card reveals and reading flow; verify CMS content rendering/escaping and no broken image states. |
| `/case-studies` | Measurement approach, explicitly illustrative example, related workflow/reporting, CTA | Reveal step/cards; ensure illustrative claims remain labeled and not mistaken for measured client result. |
| `/contact` | Contact channels, lead form, next steps, map/location, alternate pathways | Form submission and map external links; test small-screen layout. |
| `/faq` | Audience/stage navigation and accordion groups for provider, pricing and patient questions | Radix keyboard interactions; test all groups and deep links. |
| `/guides`, `/provider-resources`, `/resources` | Guide/resource cards, references, related pathways and CTAs | Card reveals/download/navigation; verify destination integrity and accessible links. |
| `/hipaa-privacy`, `/privacy-policy`, `/terms-of-service` | Long-form policy/legal content | Static reading, anchor/heading hierarchy and mobile typography. |
| `/how-it-works` | Lifecycle, ownership, interactive workflow comparison, onboarding, integrations, FAQ | Workflow stage selection plus reveals; Before & After needs explicit desktop/tablet/mobile and keyboard review. |
| `/integrations` | Platform directory/groups, integration steps, related routes, CTA | Directory search/filter if present; verify result empty state and keyboard. |
| `/locations` | Address/contact details and map | External map link and responsive map; validate destination. |
| `/patient-helpdesk` | Patient-safe guidance and support pathways; backend patient lookup/pay deliberately unavailable (410) | Verify no misleading payment/lookup affordance and clear safe support options. |
| `/pricing` | Pricing/engagement explanation, FAQ/CTA | Static/interactive navigation; verify no unsupported price claims. |
| `/request-billing-review`, `/request-consultation` | Dedicated conversion and qualification forms, trust/safety guidance | Form validation, pending/error/success, thank-you redirect and attribution. |
| `/roi-calculator` | Scenario inputs, estimate display, calculation explanation, limitations, CTA | Interactive controls; verify boundary cases, touch, reduced-motion and disclaimers. |
| `/security` | Diligence checklist, standards/evidence, FAQ, CTA | Accordion and contact links; all security claims require factual review. |
| `/services`, `/services/[slug]` | Service explorer/overview, included steps, FAQ, related services/specialties, CTA | Service selection/search if present; verify links/state and responsive card flow. |
| `/sitemap` | Grouped route directory | Static navigation; verify every link and semantic grouping. |
| `/specialties`, `/specialties/[slug]` | Specialty directory/detail, billing workflow, services, FAQ, related specialties, CTA | Directory discovery and section links; verify dynamic slug 404 and mobile card grid. |
| `/switching-to-trupaid` | Transition phases, biller handoff checklist, A/R risk and CTA | Phase reveals; verify scannability/keyboard. |
| `/thank-you` | Submission confirmation and next steps | Static confirmation; ensure no sensitive query content and direct-load behavior. |
| `/why-trupaid` | Differentiators, explicit claim boundaries, FAQ, CTA | Accordion/reveals; verify claims and FAQs, especially on mobile. |
| `/admin` | Overview dashboard, enquiries table/detail, article management/editor, Settings tab with current-password change and confirmation | Password-change API, mandatory bootstrap change and session invalidation passed local HTTP integration. Browser UI review remains blocked by missing Chromium; website/security/storage settings and full audit-log viewer are not implemented. |

## Source-level observations

- Many page modules use shared `Reveal`, and some have specific interactive components; avoid introducing animation to static legal/SEO text merely for effect.
- `src/components/motion.tsx` contains global Lenis smooth scrolling, scroll-to-anchor handling, a scroll progress bar, back-to-top, typewriter and reveal helpers. Confirm OS + user preference behavior for each. The back-to-top smooth scroll currently needs specific reduced-motion verification.
- `src/components/rcm-story.tsx`, `workflow.tsx`, `interactive.tsx`, `service-explorer.tsx`, `platform-directory.tsx`, `map.tsx`, `live-desk.tsx`, `exit-intent.tsx` implement route-specific interactive surfaces.
- Full verification matrix is pending; no row above is marked tested and verified. Use browser viewport and keyboard checks on desktop, tablet and mobile, plus OS/user reduced-motion and no-JS/error states.
