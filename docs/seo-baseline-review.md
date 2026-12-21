# SEO baseline review — 2026-12-21

## Decision

Reviewed the four description-only differences reported by a complete local production crawl against the checked-in SEO baseline. The current rendered metadata matches the current page content and its visible service availability. Titles, canonicals, H1s, HTTP statuses, sitemap coverage, and redirect destinations were unchanged in this comparison. No source metadata or verified business details were changed as part of this baseline review.

The older SEO/content baselines predate the current copy already present in the active `main` code. In particular, the patient-helpdesk descriptions now accurately say that online statement lookup and payment are not available and direct visitors to contact the appropriate billing office. The broader home/location wording and the service description are also the exact current rendered text. These existing source values are retained; the snapshot is refreshed only after all 70 routes and configured redirects passed the live crawl.

## URLs reviewed

- `/` — current description retains current service language and U.S. scope; no new numeric performance claim added.
- `/locations` — retains the verified West Hartford address and phone; phrasing already present in source is retained.
- `/patient-helpdesk` — accurately discloses unavailable online lookup/payment and callback/contact path.
- `/services/patient-helpdesk` — same availability disclosure as the rendered service page.

## Verification performed

- Complete production-mode local crawl: 70/70 requested URLs returned HTTP 200.
- Configured permanent redirects: all checked for permanent response, HTTP 200 destination, and no redirect chain.
- The first regression comparison reported only the four descriptions listed above; no status, title, canonical, or H1 differences.
- Baseline refreshed explicitly after review using `--live` and `--update-baseline`; later changes remain reportable and fail the live SEO CI gate until reviewed.

## Later review: global description correction

On 2026-12-21 the global site description was corrected to remove the malformed phrase “Request a Billing Review available.” A complete local production crawl then reported one expected difference on `/admin`, which inherits the root metadata description while remaining `noindex,nofollow`. The `/admin` baseline row was updated only for this explicitly requested global description change. The patient-helpdesk baseline rows were not changed by this later review. The live crawl verified 70 pages, 0 critical findings and 0 warnings after this one-row adjustment.

This review is an engineering record of the current content state, not evidence of search-engine indexing, rankings, or external validation.
