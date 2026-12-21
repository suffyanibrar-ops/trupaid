export type CaseStudy = {
  slug: string;
  title: string;
  practice: string;
  specialty: string;
  specialtySlug: string;
  serviceSlugs: string[];
  challenge: string;
  approach: string[];
  results: { label: string; value: string }[];
  quote: string;
  quoteRole: string;
  duration: string;
  image: string;
};

/**
 * Published client case studies.
 *
 * Intentionally EMPTY. The previous build published four engagements with invented
 * dollar outcomes; those have been removed. Client engagements are added here only
 * once TruPaid supplies the details, the measurement period and written permission.
 */
export const caseStudies: CaseStudy[] = [];

export const caseStudySlugs = caseStudies.map((item) => item.slug);

/**
 * How results are measured and reported. This replaces numeric claims until verified
 * client data is supplied — it is a description of methodology, not a performance claim.
 */
export const resultsFramework = [
  {
    title: "A baseline from your own reports",
    detail:
      "Before anything changes, we review 90 days of claims, denials and A/R ageing and record the starting point — take-home dollars, clean-claim rate, days in A/R and denial categories. Every later comparison is made against that baseline.",
    icon: "SearchCheck",
  },
  {
    title: "What we report every month",
    detail:
      "Clean claim rate, days in A/R by bucket, denial trends by reason code, payments posted, underpayment variances and provider-level detail. The same numbers we use internally, not a marketing summary.",
    icon: "LineChart",
  },
  {
    title: "How improvement is verified",
    detail:
      "Improvement is measured net of seasonal payer behaviour and prior-period adjustments, and reviewed with you monthly. We would rather show a smaller, defensible number than a large one that cannot be reconciled.",
    icon: "ClipboardCheck",
  },
];

/**
 * Illustrative engagement, clearly labelled as illustrative. It deliberately uses
 * no practice name and no dollar recovery figure.
 */
export const illustrativeEngagement = {
  title: "Illustrative engagement: aged A/R cleanup",
  disclaimer:
    "Illustrative example based on how a typical aged-A/R project is run. It is not a client testimonial and contains no client data or outcome figure.",
  steps: [
    "Segment the ageing book by payer, dollar value and denial reason before working any claim.",
    "Prioritise claims that are still inside a filing or appeal window; document the rest with a recommended write-off decision.",
    "Correct enrollment and payer-setup gaps that are blocking payment, then rebill.",
    "Report recovered dollars weekly against the segmented baseline so progress is visible and reconcilable.",
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Locations                                                           */
/* ------------------------------------------------------------------ */

export const offices = [
  {
    name: "Head office — West Hartford",
    street: "2668 Albany Avenue",
    city: "West Hartford",
    region: "CT",
    postalCode: "06117",
    country: "United States",
    phone: "+1 (475) 347-7370",
    hours: "Monday–Friday, 8:00 AM–7:00 PM ET",
    note: "Revenue leadership, credentialing and provider support.",
  },
];

export const serviceArea = [
  "Connecticut",
  "New York",
  "Massachusetts",
  "Rhode Island",
  "New Jersey",
  "Pennsylvania",
  "Florida",
  "Texas",
  "California",
  "Illinois",
  "Ohio",
  "Georgia",
];

/** Google Maps embed: no API key required. */
export const mapEmbedUrl =
  "https://www.google.com/maps?q=2668%20Albany%20Avenue%2C%20West%20Hartford%2C%20CT%2006117&z=14&output=embed";

export const mapDirectionsUrl =
  "https://www.google.com/maps/dir/?api=1&destination=2668+Albany+Avenue,+West+Hartford,+CT+06117";

/* ------------------------------------------------------------------ */
/* Integrations                                                        */
/* ------------------------------------------------------------------ */

export const integrationGroups = [
  {
    title: "Enterprise & health-system platforms",
    icon: "Building2",
    description:
      "Deep configuration experience with large-suite billing, reporting and facility claims.",
    systems: ["Epic", "Cerner", "Allscripts", "Meditech"],
  },
  {
    title: "Ambulatory EHR & practice management",
    icon: "Stethoscope",
    description:
      "Where most independent practices live. We work inside your system — no rip-and-replace.",
    systems: ["Athenahealth", "eClinicalWorks", "NextGen", "AdvancedMD", "DrChrono", "Kareo / Tebra"],
  },
  {
    title: "Specialty platforms",
    icon: "Sparkles",
    description:
      "Specialty-specific systems with their own encounter and coding workflows.",
    systems: ["TherapyNotes", "SimplePractice", "CollaborateMD", "Practice Fusion", "ModMed"],
  },
  {
    title: "Clearinghouses & payment tools",
    icon: "Plug",
    description:
      "Claim scrubbing, remittance posting and patient payment paths we work with daily.",
    systems: ["Availity", "Change Healthcare", "Waystar", "Trizetto", "Office Ally", "InstaMed"],
  },
];

/* ------------------------------------------------------------------ */
/* Security pillars                                                    */
/* ------------------------------------------------------------------ */

export const securityPillars = [
  {
    title: "Business associate agreements first",
    group: "Agreements & access",
    icon: "FileCheck2",
    description:
      "We execute a HIPAA BAA before any patient data changes hands. Subcontractors are bound by equivalent written terms.",
  },
  {
    title: "Minimum necessary access",
    icon: "Lock",
    group: "Agreements & access",
    description:
      "Access is role-based and limited to the assigned team for your account. Joiners and leavers are provisioned and revoked through a documented checklist.",
  },
  {
    title: "Encryption in transit and at rest",
    group: "Data handling",
    icon: "ShieldCheck",
    description:
      "Data moves over encrypted channels, credentials are never shared between staff, and devices are managed with full-disk encryption.",
  },
  {
    title: "Workforce training",
    group: "People",
    icon: "Users",
    description:
      "Every team member completes annual HIPAA, fraud-prevention and security awareness training, with attendance documented.",
  },
  {
    title: "Exclusion and sanction screening",
    icon: "ScanSearch",
    group: "People",
    description:
      "Team members are screened against federal exclusion lists at hire and on a recurring schedule, with records retained.",
  },
  {
    title: "Audit logging and monitoring",
    group: "Monitoring & response",
    icon: "Activity",
    description:
      "Access to billing systems is logged and reviewed. Anomalous activity triggers a documented review.",
  },
  {
    title: "Incident response",
    icon: "Zap",
    group: "Monitoring & response",
    description:
      "A written response plan defines roles, timelines and notification duties so a suspected incident is contained and reported as required.",
  },
  {
    title: "Secure payments",
    icon: "CreditCard",
    group: "Data handling",
    description:
      "Card payments run through PCI-validated processors. We never store full card numbers, and patients are never asked for details by email.",
  },
];

export const securityFaqs = [
  {
    q: "Are you a business associate under HIPAA?",
    a: "Yes. For billing, coding, credentialing and patient helpdesk work we act as a business associate. We sign a BAA that defines permitted uses, safeguards, subcontractor obligations, breach notification and data return or destruction on termination.",
  },
  {
    q: "Do you use offshore staff, and does that change anything?",
    a: "Your account is staffed by a named US-based lead. Where supporting work is performed by additional team members, they are covered by the same BAA, training and access controls, and we disclose the arrangement during onboarding.",
  },
  {
    q: "What happens to our data if we leave?",
    a: "Data remains yours. We support an orderly transition, export claim and remittance records at no additional charge, and destroy remaining copies according to the retention terms in the BAA.",
  },
  {
    q: "How do you prevent fraud in the billing process?",
    a: "We use accuracy checks, exclusion screening, documented coding rationale, separation of duties between coding and posting, and internal quality reviews on sampled claims.",
  },
];
