# Phase 1 — Business Facts Register

**Rule:** nothing is published on the website unless it is listed here as **Verified**.
Unverified items are held back and listed for confirmation. No fact was invented,
extrapolated or "rounded up" during this build.

Machine-readable copy: `src/lib/business-facts.ts` (the only place contact details and
compliance statements are defined — every page reads from it).

---

## Verified from the existing website (trupaidbilling.com)

| Fact | Value | Source |
| --- | --- | --- |
| Brand name | TruPaid Billing | Live site title/H1 |
| Positioning | "Trusted medical billing and RCM company serving healthcare providers across the United States" | Homepage |
| Mission | Deliver accurate, compliant, transparent revenue cycle services that maximise profitability and reduce administrative stress | About page |
| Vision | Leading RCM partner known for integrity, efficiency and exceptional customer service | About page |
| Values | Accuracy, Transparency, Efficiency, Integrity, Support | Homepage |
| Services | Medical Billing & RCM; Credentialing & Provider Enrollment; Medical Coding; Charge & Payment Posting; A/R Follow-Up; Financial Reporting; Patient Helpdesk | Homepage + service pages |
| Onboarding | "Once we receive your documents and EHR access, onboarding can begin within 48–72 hours." | Service-page FAQ |
| EHR position | Works with all major EHR/PM systems and adapts to the client's workflow | Service-page FAQ |
| Payers | Medicare, Medicaid, commercial payers, workers' compensation | Service-page FAQ |
| Specialties (stated) | "primary care, internal medicine, cardiology, orthopedics, behavioral health, telemedicine, and more" | Service-page FAQ |
| After-hours posture | "Round-the-Clock Support", "24/7 Denial Management & Chargeback Prevention" | Homepage |
| Sales email | info@trupaidbilling.com | Contact page |
| Support email | info@trupaidrcm.com | Contact page |
| Business telephone | +1 860-781-9987 | Owner-provided in the current implementation request; clickable as `tel:+18607819987` |
| WhatsApp | +1 860-212-4581 | Owner-provided in the current implementation request; link `https://wa.me/18602124581` |
| Secondary phone | Not published | Prior secondary number removed from the active source of truth pending confirmation |
| Address | 2668 Albany Avenue, West Hartford, CT 06117 | Contact page |
| Social profiles | Facebook, Instagram, YouTube | Footer (links are generic — see open questions) |

## Removed from the previous build — unsupported by any source

| Claim that was live on the new build | Action |
| --- | --- |
| 98.6% first-pass clean claim rate | Removed everywhere (hero, stats, about, metadata) |
| 21-day average A/R | Removed |
| 12+ years of RCM experience | Removed |
| "Rated 5.0 by practice leaders" | Removed |
| Four testimonials (CT, NY, MA, RI) | Removed from public pages |
| Four case studies (denials down 61%, $112K recovered, 6-week faster credentialing, calls down 35%) | Replaced with a measurement framework; no dollar outcome is published |
| "$182,430 net collections / 12.4%" hero dashboard | Relabelled as an illustrative example |
| Synthetic "claims paid today" feed presented as live client activity | Relabelled "example activity" |
| Pricing "From 4.5% / 5.75% of monthly collections", "$199/provider/payer", "$499/mo" | Replaced with pricing-model explanations; no rate is published |
| "HIPAA certified" style implication | Never published; HIPAA is stated as a business-associate posture |

## Open business confirmations required

1. **Canonical email inbox — RESOLVED.** Owner confirmation: `info@trupaidbilling.com` is the single
   published address. The legacy `info@trupaidrcm.com` (old contact page) is no longer displayed on
   the website; it remains recorded here for reference only.
2. **Legacy address.** One legacy footer template listed *768 Market Street, San Francisco,
   CA 64015*. Confirm it is not a valid business location (it is not published anywhere on
   this site).
3. **Secondary phone** `+1 (470) 826-5297` — is it still in service, and for which team?
4. **After-hours coverage.** Is support genuinely 24/7, or business hours plus urgent
   escalation? The site currently says *"Monday–Friday, 8:00 AM–7:00 PM ET · urgent
   escalation available after hours."*
5. **Performance statistics.** If TruPaid has measured figures (clean claim rate, days in
   A/R, denial rate), provide the source and measurement period so we can publish them.
6. **Testimonials.** Provide approved, attributable client quotes with permission to publish.
7. **Case studies.** Provide anonymised engagements with the measurement period and method
   so outcomes can be published honestly.
8. **Pricing structure.** Confirm whether pricing is percentage-of-collections, flat fee,
   per-claim or project-based (and whether a "free billing review" is unconditional).
9. **Patient Billing Support** — is this offered as a standalone service or only with RCM?
10. **Specialties.** Confirm operational capability for: podiatry, internal medicine,
    occupational therapy, mental health, and the other programs listed on `/specialties`.
11. **Team & credentials.** Any named team members, certifications (CPC, CCS, CRC) or
    years-in-business figures worth publishing.
12. **Social profile URLs.** Confirm the Facebook, Instagram and YouTube destinations.
13. **Email notification service.** No transactional email provider is configured; leads are
    stored in the application's configured SQLite database and visible in `/admin`. Confirm the mailbox to notify, and we can
    wire a provider (Resend/Postmark/SES) with an env var.
14. **Accessibility contact.** Confirm the email address to publish in the accessibility
    statement (currently `info@trupaidbilling.com`).

## Claim rules applied throughout the site

- No invented statistics, ratings, client counts or guarantees.
- No "HIPAA certified" wording; HIPAA is described as a business-associate posture with a BAA.
- No universal-EHR claim; worded as "most major systems — confirm yours during the review".
- No blanket 24/7 promise.
- Any illustrative number is labelled as illustrative (hero mock, ROI calculator, example feed).
- Marketing forms explicitly instruct visitors not to submit PHI.
