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
    title: "Agree the baseline and source",
    detail:
      "If performance review is in scope, agree the date range, source reports and definitions first. Common starting points include claims, denials and A/R ageing; any patient-level data requires an approved secure-transfer process.",
    icon: "SearchCheck",
  },
  {
    title: "Define what will be reported",
    detail:
      "Possible measures include clean-claim rate, days in A/R by bucket, denial trends, payments posted and underpayment variances. Confirm the measures, cadence and level of detail in the engagement scope.",
    icon: "LineChart",
  },
  {
    title: "Make comparisons interpretable",
    detail:
      "Document the measurement period, definitions, adjustments and limits alongside each comparison. Payer rules, specialty, seasonality and source-system data can affect interpretation.",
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
    "Process illustration only. It is not a client testimonial, a description of a specific engagement, or a promise that every step is available; scope, timing and outcomes depend on the written agreement and payer rules.",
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
      "Examples of enterprise health-system products. Listing a product does not confirm TruPaid compatibility or integration; verify the exact platform, version and workflow before engagement.",
    systems: ["Epic", "Cerner", "Allscripts", "Meditech"],
  },
  {
    title: "Ambulatory EHR & practice management",
    icon: "Stethoscope",
    description:
      "Examples of ambulatory EHR and practice-management products. Confirm the exact product, version, access model and workflow fit before engagement.",
    systems: ["Athenahealth", "eClinicalWorks", "NextGen", "AdvancedMD", "DrChrono", "Kareo / Tebra"],
  },
  {
    title: "Specialty platforms",
    icon: "Sparkles",
    description:
      "Examples of specialty-focused software products. Listing a product does not represent a confirmed integration or compatibility commitment.",
    systems: ["TherapyNotes", "SimplePractice", "CollaborateMD", "Practice Fusion", "ModMed"],
  },
  {
    title: "Clearinghouses & payment tools",
    icon: "Plug",
    description:
      "Examples of clearinghouse and payment-related products. Confirm the vendor, service, data flow and access requirements for your specific workflow.",
    systems: ["Availity", "Change Healthcare", "Waystar", "Trizetto", "Office Ally", "InstaMed"],
  },
];

/* ------------------------------------------------------------------ */
/* Security pillars                                                    */
/* ------------------------------------------------------------------ */

export const securityPillars = [
  {
    title: "Business associate agreement",
    group: "Agreements & access",
    icon: "FileCheck2",
    description:
      "TruPaid says it will sign a BAA before receiving protected health information. Review the proposed agreement's permitted uses, safeguards, subcontractors, incident notice and return/destruction terms.",
  },
  {
    title: "Access model and review",
    icon: "Lock",
    group: "Agreements & access",
    description:
      "Before granting access, confirm which people need it, the permission levels, how access is approved and changed, and what happens when staff or the engagement changes.",
  },
  {
    title: "Encryption and storage",
    group: "Data handling",
    icon: "ShieldCheck",
    description:
      "Ask how data is protected in transit and at rest, where it is stored, and how authentication, backups and key management are handled. Confirm the exact systems used for your scope.",
  },
  {
    title: "Workforce training",
    group: "People",
    icon: "Users",
    description:
      "Ask which workforce privacy and security training is required, how often it is refreshed, who completes it and what evidence is available during diligence.",
  },
  {
    title: "Staffing and subcontractors",
    icon: "ScanSearch",
    group: "People",
    description:
      "Confirm where work will be performed, whether subcontractors are involved, which parties can access data and how those arrangements are covered by the BAA.",
  },
  {
    title: "Audit logging and monitoring",
    group: "Monitoring & response",
    icon: "Activity",
    description:
      "Ask what system access is logged, who reviews it, how unusual access is investigated and what evidence can be provided for the proposed workflow.",
  },
  {
    title: "Incident response",
    icon: "Zap",
    group: "Monitoring & response",
    description:
      "Agree how suspected incidents are reported, who is contacted, applicable timelines and cooperation responsibilities in the BAA and operating procedures.",
  },
  {
    title: "Payment handling",
    icon: "CreditCard",
    group: "Data handling",
    description:
      "If payment processing is in scope, identify the processor and each party's responsibilities. TruPaid does not claim PCI DSS certification; confirm applicable processor validation directly.",
  },
];

export const securityFaqs = [
  {
    q: "Will TruPaid sign a business associate agreement before PHI access?",
    a: "Yes. TruPaid says it will sign a BAA before receiving protected health information. Review the proposed agreement carefully, including permitted uses, safeguards, subcontractor provisions, incident notification and data return or destruction terms.",
  },
  {
    q: "Where is work performed, and are subcontractors involved?",
    a: "Confirm staffing locations, whether subcontractors are involved, and which individuals or entities may access information as part of diligence. Do not assume an arrangement; ask for applicable parties and safeguards in writing.",
  },
  {
    q: "What happens to our data if an engagement ends?",
    a: "The agreement should specify data ownership, access during transition, export format, retention and destruction, timing, responsibilities and any fees. Confirm these terms in writing before work begins.",
  },
  {
    q: "Which security controls should we verify?",
    a: "Ask for details and evidence on access permissions, authentication, encryption, logging, workforce training, incident response, subprocessors and payment handling if applicable. TruPaid does not claim SOC 2, HITRUST or HIPAA certification.",
  },
];
