# TruPaid content strategy — competitive research and source register

**Research date:** 2026-12-21 (UTC)  
**Purpose:** Internal planning and factual guardrails. Competitor copy, metrics, layouts, and testimonials are not reused. This is not evidence of TruPaid capabilities.

## Competitive review: actionable patterns

| Reference | Observed strategy | Adaptation for TruPaid | Guardrail |
|---|---|---|---|
| [R1](https://www.r1rcm.com/) | Positions an integrated revenue-cycle operating model; connects technology, operating expertise, client proof, trust/security resources, and clear partnership CTAs. | Explain how one workflow connects charge readiness, claims, remits, denials, and A/R, and link operational explanations to a relevant next step. | R1 is an enterprise-scale company with published client and performance claims. Do not imply equivalent technology, scale, customer base, certifications, or outcomes. |
| [MB Claims specialty directory](https://www.mbclaims.com/specialties/) | Makes specialty discovery scannable, gives each specialty its own operational context, describes scoping around systems/payer mix/staffing/A/R, and clarifies that a guide is not a fixed outcome promise. | Give each specialty a distinctive problem-led introduction, workflow notes, common leakage examples, fit guidance, and links to relevant TruPaid service details. Explain scope before claiming service inclusion. | Do not copy published audit timing, rates, turnaround guarantees, integrations, or their service commitments. |
| [RevenueCTRL specialties](https://revenuectrl.com/specialties) | Groups related specialties by care setting and names examples of specialty-specific coding, authorization, and documentation concerns; provides paths from specialty to service/pricing/audit. | Organize specialty links around buyer intent and describe only relevant scenarios; connect those pages to service pages and educational resources. | Payer and coding details vary. Treat examples as questions to verify against the actual plan and current policy, not universal rules. |
| [Ameridial RCM](https://www.ameridial.com/services/healthcare-provider/revenue-cycle-management/) | Explains RCM as connected functions, breaks service scope into operational components, and distinguishes provider segments and patient-access work. | Show boundaries and handoffs between the services TruPaid actually lists, with a clear practice-side input/responsibility at each step. | Do not claim unverified patient access, AI, workforce size, HIPAA certification, or operating outcomes. |
| [Vee Healthtek impact](https://www.veehealthtek.com/why-us/impact) | Case studies have profile, context/challenge, operational intervention, and measured impact; complex transitions are presented as workflows rather than generic testimonials. | Use a repeatable evidence standard for any future TruPaid case study: permission, anonymization approval, baseline, denominator, period, exclusions, method, and client sign-off. For now, publish methodology and explicitly illustrative process examples only. | Competitor outcomes are not TruPaid outcomes; current TruPaid case-study register is intentionally empty. |
| [SCALE Healthcare case studies](https://www.scaleconsulting.com/rcm/case-study) | Uses client profile/specialty and concrete operational pain points (aging, unposted remits, credentialing, workflow transitions) to make RCM work tangible. | Prefer operational detail and clear scope over generic claims; explain what a billing review examines and what information is not needed at marketing-form stage. | Do not use their client facts, results, or identifying details. |

## Buyer journey adopted

1. **Recognize:** identify a practice situation (unworked aging, denial patterns, enrollment delays, charge flow) without asserting a guaranteed loss.
2. **Understand:** explain the specialty/service workflow and where to inspect records, timing, coverage, and handoffs.
3. **Evaluate:** state what TruPaid handles, what the practice supplies, what outputs may be agreed in scope, and what varies by payer or system.
4. **Trust:** explain security boundaries, BAA-before-PHI posture, process, methodology, and unconfirmed capabilities honestly.
5. **Act:** offer a relevant billing review/consultation; request summary-level information only and warn visitors not to submit PHI through marketing forms.

## Primary source register (accessed 2026-12-21)

| Source | Research note / appropriate use | Content supported |
|---|---|---|
| [CMS Physician Fee Schedule](https://www.cms.gov/medicare/payment/fee-schedules/physician) | Official CMS overview identifies PFS as payment method for enrolled providers and links current care-management, telehealth, therapy, and other material. Page displayed updated 2026-11-05 at access. Check current year material before making time-sensitive statements. | General statement that Medicare professional payment and coverage sources change; direct readers to current official policy. Not a coding decision. |
| [CMS Medicare coverage database](https://www.cms.gov/medicare-coverage-database/) | Official source for Medicare coverage documents and local/national coverage policy. Access tool did not return page content on this review; URL recorded for owner/editor verification before detailed claims. | Source to check Medicare-specific coverage references, not evidence that any one service is covered. |
| [CMS Medicare billing and coding](https://www.cms.gov/medicare/coding-billing) | Official CMS source; fetch failed in this research pass, so no detailed policy assertion is derived from it. | Candidate source for later targeted review. |
| [CMS NPPES](https://nppes.cms.hhs.gov/) | Official NPI enumeration system. | Provider identifiers should be checked with the provider and authoritative records; an NPI alone does not establish payer enrollment or coverage. |
| [CAQH ProView](https://proview.caqh.org/) | Industry credentialing data service; site access/policy was not independently verified in this pass. | Potential source for application-data workflow; do not imply TruPaid's access or a CAQH-specific deliverable absent owner confirmation. |

## Claim governance for this content pass

Use `src/lib/business-facts.ts` as the canonical allow/deny list and `docs/BUSINESS-FACTS.md` as the open-question register. Statements about named staff, certified coder availability, same-day/24-hour charge handling, exact denial timelines, weekly/quarterly/live reporting, dashboard access, contract terms, free assessment conditions, and patient-helpdesk coverage are **not approved unless the business owner confirms scope and evidence**. General workflow descriptions should use conditional, scoped language (for example, “as agreed in the engagement”) and must not imply all payers or practices follow one rule.

No client result, testimonial, certification, customer count, performance statistic, or guarantee was added. All compliance and operational content remains general information, not coding, legal, coverage, or reimbursement advice.
