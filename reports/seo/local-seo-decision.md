# Local SEO eligibility decision

Date: 2026-02-14

## Decision

**Eligible — with limits.** TruPaid Billing publishes a single physical business address and a local phone
number on its own website:

- 2668 Albany Avenue, West Hartford, CT 06117
- +1 (475) 347-7370

Because the business publishes a real street address and serves clients nationally, it qualifies for
local business markup for **that one location**, and it does **not** qualify for multiple-location or
city-landing-page treatment.

## What was implemented

| Item | Status |
| --- | --- |
| `ProfessionalService` schema (LocalBusiness subtype) with address, phone, email, weekday hours | Implemented in `src/lib/seo.ts`, emitted site-wide |
| NAP consistency | One canonical source (`src/lib/business-facts.ts`) feeds every page, schema node and the footer |
| Google Map on `/locations` and `/contact` | Implemented (keyless embed, deferred until scrolled into view, static fallback with map link) |
| Geographic copy | National service framing; West Hartford only where the office is genuinely relevant |
| City/state landing pages | **Not created** — the business does not have local offices in other cities |
| Review / rating schema | **Not implemented** — no verified reviews exist |

## What the owner must do (cannot be done from code)

1. Confirm 2668 Albany Avenue is the current, publicly servicable office address.
2. Confirm whether `+1 (470) 826-5297` is still in service.
3. Confirm which email is canonical: `info@trupaidbilling.com` or `info@trupaidrcm.com`. A legacy footer
   template also showed "768 Market Street, San Francisco, CA 64015" — that address appears nowhere on
   this site and should be treated as obsolete unless confirmed otherwise.
4. Claim or verify a Google Business Profile using exactly the same name, address and phone. Verify
   eligibility against Google's service-area rules first — do not create a virtual-office profile.
5. Build a genuine review process (ask clients after a completed engagement). Reviews must come from real
   clients; none are invented here.
6. Keep external citations consistent (same NAP) on any directory that is genuinely relevant.

## Trailing-slash and hostname handling

Legacy WordPress URLs used trailing slashes; they 308 to non-slash canonicals in one hop. Apex-host
enforcement (`www` → non-`www`) is a platform/DNS setting and is listed as an owner action.
