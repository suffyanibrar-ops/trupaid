/**
 * Business facts — single source of truth.
 *
 * Every public claim on the website must be backed by an entry here. Facts marked
 * `verified: true` come from the company's existing website. Facts marked
 * `verified: false` are NOT published as claims; they are listed so the business can
 * confirm them. Nothing in this file may be invented or "improved" during a redesign.
 *
 * Full register with owners and open questions: docs/BUSINESS-FACTS.md
 */

export type FactStatus = "verified" | "unconfirmed";

export const businessFacts = {
  legalName: "TruPaid Billing LLC",
  brandName: "TruPaid Billing",
  shortName: "TruPaid",
  website: "https://trupaidbilling.com",

  /* ---------------------------------------------------------------- contact */
  contact: {
    salesEmail: "info@trupaidbilling.com",
    /**
     * Single published inbox. The legacy "info@trupaidrcm.com" appears on the old
     * contact page; the brief confirms info@trupaidbilling.com as the canonical
     * contact address, so every customer-facing surface now uses it. The legacy
     * value is kept in the open-questions note below for confirmation.
     */
    supportEmail: "info@trupaidbilling.com",
    legacySupportEmail: "info@trupaidrcm.com",
    primaryPhone: "+1 860-781-9987",
    primaryPhoneHref: "+18607819987",
    whatsappPhone: "+1 860-212-4581",
    whatsappHref: "https://wa.me/18602124581",
    address: {
      line1: "2668 Albany Avenue",
      city: "West Hartford",
      state: "CT",
      zip: "06117",
      country: "United States",
    },
    hours: "Unconfirmed; do not publish until business confirms current hours.",
    /** Historical claims about support hours and after-hours escalation are not
     * operationally confirmed for this audit. Do not publish a coverage promise. */
    afterHours: "Unconfirmed; do not publish until business confirms the coverage model.",
    /** Address found in one legacy footer template — not used anywhere on this site. */
    conflictingLegacyAddress: "768 Market Street, San Francisco, CA 64015",
    conflictingEmailNote:
      "The old live site showed info@trupaidrcm.com on its contact page and info@trupaidbilling.com in the footer. Per owner confirmation, info@trupaidbilling.com is the single canonical address and is now used on every page; the legacy address is retained here only for reference.",
  },

  /* ---------------------------------------------------------------- service */
  onboarding: {
    statement: "Onboarding start date, scope, access needs and milestones are agreed with each practice",
    source: "The previous website stated a 48–72 hour start window. No current operational confirmation was available for this audit, so the quantified promise is not published.",
  },

  coverage: {
    statement: "Serving healthcare providers across the United States",
    source: "Existing website: “serving healthcare providers across the United States”",
    /** Per-state footprint has not been confirmed; only the national statement is published. */
    stateByStateClaim: "unconfirmed" as FactStatus,
  },

  /* ---------------------------------------------------------------- compliance */
  compliance: {
    hipaa: "Business associate posture: we will sign a HIPAA business associate agreement before receiving PHI.",
    certificationNote:
      "TruPaid is a billing services company and does not claim HIPAA certification, SOC 2, or HITRUST certification. Payment handling references PCI-validated processors only.",
    phiInForms:
      "Marketing forms on this website must never be used to send protected health information.",
  },

  /* ---------------------------------------------------------------- facts NOT to publish */
  unconfirmed: [
    "Client count / number of practices served",
    "Years in business (a “12+ years” badge was previously published and has been removed)",
    "Clean claim rate, days in A/R or any other performance statistic",
    "Named testimonials and client quotes",
    "Case studies with dollar outcomes",
    "Star ratings or review counts",
    "Guaranteed revenue increase of any amount",
    "A blanket 24/7 support guarantee",
    "Universal EHR compatibility (published as “most major systems — confirm yours”)",
    "Team size, credentials held, or named staff",
    "Whether Patient Billing Support is offered as a standalone service",
    "Whether the “Free Billing Review” offer is unconditional",
    "Standard contract term, renewal period, termination notice, setup or onboarding fees",
    "Denial recovery percentages or any fixed recoverability assumption",
    "A one-business-day response commitment for all marketing enquiries",
    "Specific encryption, MFA, logging, workforce screening/training, incident-response or device-management controls",
    "Specific subcontractor locations, vendors, data-retention periods or data-export fees",
  ],
} as const;

/** Canonical CTA labels used site-wide (single primary action). */
export const primaryCta = {
  label: "Request a Billing Review",
  href: "/request-billing-review",
} as const;

export const secondaryCta = {
  label: "Request a Consultation",
  href: "/request-consultation",
} as const;

/**
 * Pages that explicitly describe capability limits. Linked from CTAs so that
 * visitors are never over-promised.
 */
export const honestLimits = [
  "We work inside your existing EHR and clearinghouse rather than replacing them.",
  "Performance depends on specialty, payer mix, documentation quality and historical A/R.",
  "We do not publish client statistics until those figures are verified and approved for release.",
] as const;
