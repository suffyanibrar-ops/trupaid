import { businessFacts } from "@/lib/business-facts";
import { specialtyGroups } from "@/lib/specialties";

export const company = {
  name: businessFacts.brandName,
  shortName: businessFacts.shortName,
  legalName: businessFacts.legalName,
  tagline: "Your partner in revenue integrity.",
  description:
    "TruPaid Billing describes medical billing and revenue cycle management services for healthcare providers. Review any proposed work, system fit, access requirements, reporting and service commitments directly with the business.",
  phone: businessFacts.contact.primaryPhone,
  phoneHref: businessFacts.contact.primaryPhoneHref,
  whatsappPhone: businessFacts.contact.whatsappPhone,
  whatsappHref: businessFacts.contact.whatsappHref,
  email: businessFacts.contact.salesEmail,
  supportEmail: businessFacts.contact.supportEmail,
  address: businessFacts.contact.address,
  // Brand social URLs are intentionally omitted until the verified profiles are supplied.
  socials: [] as { label: string; href: string; icon: string }[],
} as const;

export type NavChild = { label: string; href: string; description?: string };
export type NavPromo = { text: string; label: string; href: string };
export type NavItem = { label: string; href: string; children?: NavChild[]; promo?: NavPromo };

/**
 * Primary navigation.
 *
 * Built lazily (a function, not a constant) so it can reference the `services`
 * array declared further down this module without a temporal-dead-zone error.
 */
export function getPrimaryNav(): NavItem[] {
  const serviceChildren: NavChild[] = services.map((service) => ({
    label: service.shortTitle,
    href: `/services/${service.slug}`,
    description: service.summary.length > 78 ? `${service.summary.slice(0, 75)}…` : service.summary,
  }));

  return [
  { label: "Home", href: "/" },
  {
    label: "Services",
    href: "/services",
    children: serviceChildren,
    promo: { text: "Not sure which service you need?", label: "Request a Billing Review", href: "/request-billing-review" },
  },
  {
    label: "Specialties",
    href: "/specialties",
    children: specialtyGroups.slice(0, 8).map((specialty) => ({
      label: specialty.name,
      href: `/specialties/${specialty.slug}`,
      description: specialty.tagline,
    })),
    promo: {
      text: `We support ${specialtyGroups.length} specialty programs, each with its own coding rules.`,
      label: "View all specialties",
      href: "/specialties",
    },
  },
  {
    label: "Why TruPaid",
    href: "/why-trupaid",
    children: [
      { label: "About TruPaid", href: "/about", description: "Mission, values and how we staff accounts" },
      { label: "Our Process", href: "/how-it-works", description: "Onboarding and daily operations" },
      { label: "Why Choose TruPaid", href: "/why-trupaid", description: "What we do — and what we do not claim" },
      { label: "Switching to TruPaid", href: "/switching-to-trupaid", description: "A transition plan that protects A/R" },
      { label: "Security & Compliance", href: "/security", description: "HIPAA posture, controls and BAAs" },
      { label: "Technology & EHR", href: "/integrations", description: "Systems we work inside" },
      { label: "Reporting & Measurement", href: "/case-studies", description: "How we measure improvement" },
      { label: "Pricing", href: "/pricing", description: "How engagements are priced" },
    ],
    promo: { text: "Prefer to talk it through?", label: "Request a Consultation", href: "/request-consultation" },
  },
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Resource hub", href: "/resources", description: "Guides, tools and answers" },
      { label: "Insights & blog", href: "/blog", description: "RCM playbooks and payer updates" },
      { label: "Medical billing guides", href: "/guides", description: "Revenue cycle mechanics explained" },
      { label: "Provider resources & glossary", href: "/provider-resources", description: "Onboarding checklist and definitions" },
      { label: "FAQs", href: "/faq", description: "Answers for providers and patients" },
      { label: "Revenue leak calculator", href: "/roi-calculator", description: "Model your opportunity" },
      { label: "Patient help center", href: "/patient-helpdesk", description: "For patients with billing questions" },
    ],
    promo: { text: "Want a baseline before you decide?", label: "Request a Billing Review", href: "/request-billing-review" },
  },
  { label: "Contact", href: "/contact" },
];
}

export const stats = [
  {
    value: "Agreed plan",
    label: "Onboarding timing",
    detail: "Start date, access requirements and milestones are confirmed with each practice.",
  },
  {
    value: "Across the United States",
    label: "Service coverage",
    detail: "Payer, state and plan requirements vary; scope is confirmed for each practice.",
  },
  {
    value: "Your existing EHR",
    label: "No platform replacement by default",
    detail: "System compatibility and access requirements are confirmed before an engagement begins.",
  },
  {
    value: "Written scope",
    label: "Clear expectations before work",
    detail: "Services, responsibilities, reporting and commercial terms should be confirmed in the proposal and agreement.",
  },
];

export const trustChips = [
  "BAA before PHI access",
  "No PHI in public forms",
  "Access scoped to the engagement",
  "Terms documented before work begins",
];

export const payers = [
  "Medicare",
  "Medicaid",
  "Blue Cross Blue Shield",
  "UnitedHealthcare",
  "Aetna",
  "Cigna",
  "Humana",
  "TRICARE",
  "Medicare Advantage",
  "Workers' compensation",
  "Commercial payers",
  "Auto & liability",
];

export const values = [
  {
    title: "Accuracy",
    short: "Review the record, rules and claim details.",
    icon: "Target",
    description:
      "Coding and billing review, if included in scope, should follow the source documentation, applicable payer rules and the practice's approval workflow.",
  },
  {
    title: "Transparency",
    short: "Reporting you can read.",
    icon: "Eye",
    description:
      "If reporting is included, confirm its source data, definitions, frequency, format and intended recipients in the engagement scope.",
  },
  {
    title: "Efficiency",
    short: "Daily queues, not month-end scrambles.",
    icon: "Zap",
    description:
      "A documented daily queue can make follow-up status clearer than relying on month-end reviews alone; scope and cadence are agreed for each practice.",
  },
  {
    title: "Integrity",
    short: "We say what we will and will not claim.",
    icon: "ShieldCheck",
    description:
      "We uphold honesty and transparency in every action, from audit findings to pricing and payer escalation.",
  },
  {
    title: "Support",
    short: "Contact and escalation roles agreed in writing.",
    icon: "HeartHandshake",
    description:
      "Confirm points of contact, escalation steps and communication cadence for the proposed scope before work begins.",
  },
];

export const differentiators = [
  {
    title: "Work ownership defined before kickoff",
    short: "Confirm roles, handoffs and escalation contacts.",
    description:
      "Document the roles, queue ownership, handoffs and escalation contacts included in the proposed engagement.",
    icon: "Users",
  },
  {
    title: "Coordinate work across the revenue cycle",
    short: "Agree which functions and handoffs are in scope.",
    description:
      "If multiple service areas are included, document their dependencies, handoffs and practice-side responsibilities rather than assuming a single combined workflow.",
    icon: "GitBranch",
  },
  {
    title: "Denials tracked with clear ownership",
    short: "Root-cause analysis with payer-specific appeals.",
    description:
      "Denial analysis, appeal preparation and workflow feedback can be considered in scope; agree categories, review cadence, source data and responsibilities for each engagement.",
    icon: "ShieldCheck",
  },
  {
    title: "Confirm system fit before sharing access",
    short: "Product, version, workflow and permissions reviewed first.",
    description:
      "Product names are examples, not a compatibility guarantee. Confirm the EHR, clearinghouse, version, workflow and access model for the proposed scope.",
    icon: "Plug",
  },
  {
    title: "Reporting terms stated up front",
    short: "Agree measures, source data and cadence.",
    description:
      "Confirm any included measures, reports, source-system fields, definitions, cadence and access in the written engagement scope.",
    icon: "LineChart",
  },
  {
    title: "Patient billing contact boundaries",
    short: "This website offers callback-request intake only.",
    description:
      "Patient callback requests can be routed to the appropriate billing office; online account lookup and payments are not currently available.",
    icon: "Headset",
  },
];

export const processSteps = [
  {
    step: "01",
    title: "Discuss fit and scope",
    duration: "Before any data is shared",
    description:
      "Start with non-identifying practice context. Agree the services, information required, any fees, deliverables and secure-transfer steps before sharing patient or claim records.",
    bullets: ["Specialty and systems", "High-level workflow priorities", "Possible review records", "Scope and terms in writing"],
    icon: "SearchCheck",
  },
  {
    step: "02",
    title: "Plan onboarding and access",
    duration: "Start date and milestones agreed after scope and access review",
    description:
      "Confirm authorized users, access permissions and payer workflows in writing. TruPaid says it will sign a BAA before receiving PHI; start date and milestones are confirmed after readiness review and are not a go-live deadline.",
    bullets: ["BAA before PHI", "Access users and permissions", "Workflow and payer mapping", "Cutover criteria agreed"],
    icon: "Plug",
  },
  {
    step: "03",
    title: "Operate the agreed workflow",
    duration: "After system and workflow validation",
    description:
      "Depending on scope, services may include eligibility, coding, submission, posting, denial management, A/R follow-up and patient billing support. Confirm owners and turnaround targets in writing.",
    bullets: ["Selected services", "Named workflow owners", "Targets agreed in scope", "Payer deadlines considered"],
    icon: "Activity",
  },
  {
    step: "04",
    title: "Define reporting and review",
    duration: "Cadence agreed for the engagement",
    description:
      "Confirm the measures, source data, definitions, reporting detail and review cadence in the engagement scope. Any comparison should state its period and limitations.",
    bullets: ["Measures defined", "Sources identified", "Review cadence agreed", "Actions documented"],
    icon: "LineChart",
  },
];

export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  icon: string;
  tagline: string;
  summary: string;
  overview: string[];
  features: { title: string; description: string }[];
  benefits: string[];
  deliverables: string[];
  process: { title: string; description: string }[];
  metrics: { label: string; value: string }[];
  faqs: { q: string; a: string }[];
  idealFor: string[];
  /** The single search phrase this page is the canonical destination for. */
  primaryKeyword?: string;
  /** Editorial photograph used in the page's image band. */
  image?: string;
};

export const services: Service[] = [
  {
    slug: "medical-billing-rcm",
    title: "Medical Billing & Revenue Cycle Management",
    shortTitle: "Medical Billing & RCM",
    icon: "ReceiptText",
    tagline: "One accountable partner for the entire revenue cycle.",
    summary:
      "End-to-end billing and RCM support for US healthcare providers — eligibility through final payment.",
    overview: [
      "TruPaid takes ownership of the full revenue cycle so your front office can stay focused on patients. We verify eligibility, capture charges, scrub and submit claims, post payments, chase denials and keep patient balances moving — all inside your existing EHR/PM system.",
      "For a proposed engagement, document the people or roles involved, who owns each work queue, how practice staff coordinate, and which systems and payer workflows are in scope. Reporting and performance depend on agreed definitions, source data and operating conditions; no outcome is guaranteed.",
    ],
    features: [
      { title: "Eligibility & benefits verification", description: "Real-time checks on coverage, copays, deductibles and prior-auth requirements before the visit." },
      { title: "Charge capture & claim scrubbing", description: "Coding, modifier and payer-rule validation on every claim before submission." },
      { title: "Claim submission workflow", description: "Submission and clearinghouse edits can be included in scope, with owners and service targets documented for the practice." },
      { title: "Payment & adjustment posting", description: "ERA/EOB posting, contractual adjustments, secondary billing and underpayment identification." },
      { title: "Denial management", description: "Root-cause analysis, appeals and payer escalation with prevention rules fed back to coders." },
      { title: "Patient statements & helpdesk", description: "Callback requests routed to the appropriate provider billing office." },
    ],
    benefits: [
      "Fewer denials and re-work",
      "Faster, more predictable cash flow",
      "Lower cost to collect than in-house staffing",
      "Full visibility with monthly reporting",
      "Scalable support through growth and locums",
    ],
    deliverables: [
      "Dedicated billing lead and escalation path",
      "Daily work queues with turnaround targets",
      "Weekly A/R and denial snapshot",
      "Monthly financial close package",
      "Quarterly revenue strategy review",
    ],
    process: [
      { title: "Audit", description: "Baseline claims, denials, aging and contracts." },
      { title: "Transition", description: "Secure access, payer mapping and workflow design." },
      { title: "Operate", description: "Daily RCM work queues inside your EHR." },
      { title: "Optimize", description: "Monthly review and continuous prevention." },
    ],
    metrics: [
      { label: "Onboarding timeline", value: "Agreed per engagement" },
      { label: "Charge entry target", value: "Agreed in writing" },
      { label: "Denial triage", value: "Target agreed in writing" },
    ],
    faqs: [
      { q: "Do we have to switch EHR or practice management software?", a: "TruPaid describes its model as working in a practice's existing systems rather than replacing them. Confirm your specific EHR, version, workflow and access requirements before agreeing the scope." },
      { q: "Is there a minimum practice size?", a: "We support solo providers, independent groups and multi-location practices. Pricing scales with collections, and onboarding is the same whether you bill 80 or 8,000 claims a month." },
      { q: "How is pricing structured?", a: "Pricing models, setup costs, pass-through expenses and contract terms are specific to the engagement. Ask for the complete scope and commercial terms in writing before making a decision." }
    ],
    idealFor: ["Independent practices", "Multi-site groups", "New practices", "Practices leaving an in-house biller"],
    primaryKeyword: "medical billing and revenue cycle management",
    image: "/images/trupaid-revenue-team.jpg",
  },
  {
    slug: "credentialing-enrollment",
    title: "Credentialing & Provider Enrollment",
    shortTitle: "Credentialing & Enrollment",
    icon: "BadgeCheck",
    tagline: "Get in-network, stay in-network, never miss a revalidation.",
    summary:
      "Payer enrollment, CAQH maintenance and recredentialing that protects your ability to bill.",
    overview: [
      "Credentialing is the silent revenue killer: a single missed revalidation or unloaded fee schedule can stop payments for months. TruPaid manages the entire lifecycle — new provider enrollment, CAQH setup and attestation, payer contracting, Medicare PECOS and Medicaid state enrollments, plus ongoing monitoring.",
      "We track every application in a shared status log so you always know what was submitted, when follow-up occurred and what is pending on the payer side. Expirables (licenses, DEA, malpractice, board certifications) are monitored before they lapse.",
    ],
    features: [
      { title: "New provider enrollment", description: "Medicare, Medicaid and commercial payer applications prepared and tracked end-to-end." },
      { title: "CAQH setup & maintenance", description: "Profile creation, documentation uploads and re-attestation on schedule." },
      { title: "Contracting & fee schedule review", description: "Negotiation support and validation that contracted rates load correctly." },
      { title: "Recredentialing & monitoring", description: "Calendar-driven renewals plus exclusion-list and sanctions checks." },
      { title: "PECOS & state Medicaid", description: "Medicare revalidations and multi-state Medicaid enrollment support." },
      { title: "Group & location setup", description: "Type 2 NPI, group linkages, service locations and TIN associations." },
    ],
    benefits: [
      "Faster time-to-first-claim for new providers",
      "No lapse in reimbursement",
      "Clean payer records and correct fee schedules",
      "Audit-ready credential files",
      "Less administrative burden on physicians",
    ],
    deliverables: [
      "Provider credentialing tracker",
      "CAQH attestation calendar",
      "Expirables monitoring report",
      "Payer participation summary",
      "Enrollment follow-up log",
    ],
    process: [
      { title: "Profile review", description: "Collect documents and verify NPI, licenses and history." },
      { title: "Application", description: "Submit to each target payer and log submission details." },
      { title: "Follow-up", description: "Persistent payer follow-up until participation is loaded." },
      { title: "Maintain", description: "Attest, revalidate and monitor expirables proactively." },
    ],
    metrics: [
      { label: "Application tracking", value: "Status documented" },
      { label: "CAQH attestation", value: "Tracked on schedule" },
      { label: "Expirables monitoring", value: "Before lapse" },
    ],
    faqs: [
      { q: "When should a new provider start credentialing?", a: "Begin planning as early as practical and check the current application requirements and processing expectations with each target payer. Timing varies by payer, state, application completeness and provider circumstances; confirm effective dates and participation directly before billing." },
      { q: "Can you help if we are already out-of-network with a payer?", a: "Yes. We prepare and pursue participation applications, review proposed fee schedules and can support negotiation conversations where the payer allows." },
      { q: "Do you manage recredentialing for existing providers?", a: "Yes. We take over the expirables calendar, CAQH re-attestation and recredentialing submissions so nothing lapses." },
    ],
    idealFor: ["New providers", "Expanding groups", "Telehealth startups", "Providers adding new locations"],
    primaryKeyword: "provider credentialing services",
    image: "/images/trupaid-credentialing.jpg",
  },
  {
    slug: "medical-coding",
    title: "Medical Coding",
    shortTitle: "Medical Coding",
    icon: "FileCheck2",
    tagline: "Coding specialists who protect revenue and compliance at the same time.",
    summary:
      "Accurate ICD-10, CPT and HCPCS coding, audits and documentation education for your specialty.",
    overview: [
      "Coding support can be scoped around documentation review and payer-specific requirements. Confirm team credentials, scope and review protocols during the initial conversation.",
      "We also work as a second set of eyes: coding audits, documentation templates and targeted provider education reveal the patterns costing you revenue — evaluation and management leveling, modifier usage, laterality, bundling edits or missing specificity.",
    ],
    features: [
      { title: "Specialty-specific coding", description: "Coding teams aligned to your specialty's code sets, edits and carrier policies." },
      { title: "E/M leveling accuracy", description: "1995/1997 or 2021 guidelines applied consistently across providers." },
      { title: "Modifier & bundling review", description: "NCCI edits, modifier 25/59/XU usage and global surgical package review." },
      { title: "Coding audits", description: "Prospective and retrospective chart audits with a written correction plan." },
      { title: "Denial-driven education", description: "Provider feedback sessions built from your actual denial data." },
      { title: "HCC & risk adjustment", description: "Accurate capture for value-based and Medicare Advantage populations." },
    ],
    benefits: [
      "Correct reimbursement for the care you delivered",
      "Lower coding-related denial rates",
      "Audit-ready documentation",
      "Consistent coding across providers",
      "Fewer compliance surprises",
    ],
    deliverables: [
      "Coding turnaround target agreed for the engagement",
      "Audit findings report with citable references",
      "Provider education summaries",
      "Payer policy change alerts",
      "Modifier and edit cheat sheets",
    ],
    process: [
      { title: "Chart intake", description: "Secure access to documentation and operative notes." },
      { title: "Code & validate", description: "Coding, cross-checking and query resolution." },
      { title: "Quality check", description: "Second-level review of high-risk charts." },
      { title: "Educate", description: "Share findings and documentation improvements." },
    ],
    metrics: [
      { label: "Coding turnaround", value: "Target agreed in writing" },
      { label: "Coding team credentials", value: "Confirm during consultation" },
      { label: "Audit sampling", value: "Scoped to volume" },
    ],
    faqs: [
      { q: "Can you code for surgical or high-complexity specialties?", a: "Yes. Our coders cover surgical, interventional, behavioral health, primary care and multi-specialty environments, with specialty credentials matched to your case mix." },
      { q: "Do you provide documentation improvement support?", a: "Yes. Audit findings translate into practical documentation guidance and provider education sessions, without encouraging upcoding." },
      { q: "Is coding included in your full RCM service?", a: "It can be. Many practices bundle coding with billing; others use coding only as a standalone service or audit." },
    ],
    idealFor: ["Surgical groups", "Behavioral health", "Primary care", "Practices with high denial rates"],
    primaryKeyword: "medical coding services",
    image: "/images/trupaid-technology.jpg",
  },
  {
    slug: "charge-payment-posting",
    title: "Charge & Payment Posting",
    shortTitle: "Charge & Payment Posting",
    icon: "Wallet",
    tagline: "Every charge captured. Every dollar posted. Every underpayment flagged.",
    summary:
      "Daily charge entry, ERA/EOB posting, adjustments and secondary billing with reconciliation controls.",
    overview: [
      "Posting accuracy is where revenue quietly disappears. TruPaid's posting team enters charges daily, verifies CPT/ICD alignment, reconciles electronic remittances and flags underpayments against contracted rates instead of writing them off.",
      "We also handle patient payments, secondary claims, denials routed from posting, refunds and credit balances so your ledger stays clean and your month-end close is not a rescue mission.",
    ],
    features: [
      { title: "Accurate charge entry", description: "Same-day charge capture from encounter data, superbills or EHR workflows." },
      { title: "CPT/ICD verification", description: "Cross-checking codes, units, modifiers and place of service before billing." },
      { title: "ERA/EOB posting", description: "Electronic and manual remittance posting with variance review." },
      { title: "Adjustment posting", description: "Contractual adjustments applied per fee schedule, not estimate." },
      { title: "Secondary billing", description: "Timely secondary and tertiary claims with correct crossover handling." },
      { title: "Underpayment identification", description: "Variance detection against contracted rates with payer follow-up." },
    ],
    benefits: [
      "Revenue leakage stopped at the source",
      "Faster billing cycles",
      "Clean, reconciled ledger",
      "Accurate patient responsibility",
      "Fewer write-offs",
    ],
    deliverables: [
      "Daily posting and reconciliation log",
      "Underpayment variance report",
      "Unapplied cash review",
      "Credit balance resolution",
      "Month-end close support",
    ],
    process: [
      { title: "Receive", description: "Charges, remittances and payer correspondence collected daily." },
      { title: "Post", description: "Charges entered, payments and adjustments applied accurately." },
      { title: "Reconcile", description: "Deposits matched to postings; variances flagged." },
      { title: "Escalate", description: "Denials and underpayments routed to A/R follow-up." },
    ],
    metrics: [
      { label: "Charge entry target", value: "Same day" },
      { label: "Reconciliation", value: "Daily" },
      { label: "Underpayment review", value: "Against fee schedule" },
    ],
    faqs: [
      { q: "Will you post payments for claims you did not submit?", a: "Yes. We can take over posting and reconciliation for legacy A/R while your new claims run through the standard workflow." },
      { q: "How do you handle patient payments and refunds?", a: "Patient payments are posted to the ledger, credit balances are reviewed and refunds are processed according to your policy." },
      { q: "Can you identify underpayments from commercial contracts?", a: "Yes. We load contracted fee schedules and compare allowed amounts, flagging shortfalls for rework and escalation." },
    ],
    idealFor: ["High-volume practices", "Practices with unapplied cash", "Groups with multiple payers", "Post-transition cleanups"],
    primaryKeyword: "medical payment posting services",
    image: "/images/trupaid-analytics.jpg",
  },
  {
    slug: "ar-follow-up",
    title: "A/R Follow-Up & Denial Management",
    shortTitle: "A/R Follow-Up",
    icon: "PhoneCall",
    tagline: "Aging claims worked to resolution, not written off.",
    summary:
      "Proactive insurance follow-up, denial appeals and old A/R recovery with documented payer contact.",
    overview: [
      "Most practices do not have a denial problem — they have a follow-up problem. Our A/R specialists work every bucket by age, dollar value and payer behavior, using documented call notes, portal checks and appeals rather than waiting on the next remittance.",
      "Every denial gets a reason category. We fix the underlying cause with the billing or coding team, then escalate persistent payer behavior with supervisor-level contacts, and report recovered dollars so you can see exactly what the effort returned.",
    ],
    features: [
      { title: "Aging bucket management", description: "30/60/90/120+ work queues with clear ownership and daily targets." },
      { title: "Denial triage & appeals", description: "Reasonable, documented appeals with clinical support when required." },
      { title: "Payer follow-up", description: "Calls and portal checks with documented reference numbers." },
      { title: "Old A/R recovery", description: "Targeted cleanup projects for balances beyond 120 days." },
      { title: "Root-cause prevention", description: "Denial trend analysis fed back into coding and charge capture." },
      { title: "Patient billing callbacks", description: "Callback requests routed to the appropriate billing office." },
    ],
    benefits: [
      "Higher net collections",
      "Lower days in A/R",
      "Fewer preventable denials",
      "Documented, audit-ready follow-up",
      "Reduced write-offs",
    ],
    deliverables: [
      "Weekly A/R aging report",
      "Denial reason dashboard",
      "Recovered dollar tracking",
      "Appeal log with outcomes",
      "Payer escalation contacts",
    ],
    process: [
      { title: "Segment", description: "Rank A/R by age, value, payer and denial type." },
      { title: "Work", description: "Follow-up calls, portals, appeals and corrected claims." },
      { title: "Resolve", description: "Payment, reprocessing or documented write-off decision." },
      { title: "Prevent", description: "Fix root causes with billing and coding teams." },
    ],
    metrics: [
      { label: "Denial triage", value: "Target agreed in writing" },
      { label: "Appeal timing", value: "Agreed per scope and payer deadlines" },
      { label: "Aged A/R work", value: "By age, value, payer" },
    ],
    faqs: [
      { q: "Can you clean up A/R from a previous billing company?", a: "Yes. Old A/R recovery is one of our most requested projects. We quantify the recoverable pool, work it in priority order and report recovered dollars separately." },
      { q: "How quickly do you appeal denials?", a: "Timing depends on the payer deadline and the agreed workflow. Confirm service targets in writing; appeal decisions depend on documentation, payer rules and practice approval." },
      { q: "Do you write off claims?", a: "Not without your approval. Any write-off recommendation includes the follow-up history, payer response and rationale." },
    ],
    idealFor: ["Practices with high days in A/R", "High-denial specialties", "Post-EHR transitions", "Practices switching billers"],
    primaryKeyword: "medical accounts receivable follow up",
    image: "/images/trupaid-revenue-team.jpg",
  },
  {
    slug: "financial-reporting",
    title: "Financial Reporting & Analytics",
    shortTitle: "Financial Reporting",
    icon: "ChartNoAxesCombined",
    tagline: "Know exactly where your revenue stands — and why.",
    summary:
      "Monthly financial summaries, A/R aging, denial trends and provider productivity in one view.",
    overview: [
      "Good reporting answers three questions: what did we collect, what is still owed, and what should we change? TruPaid builds reporting around those decisions, with a live dashboard for operations and a monthly narrative summary for leadership.",
      "We translate the numbers — payer mix, denial families, charge lag, coding patterns, provider productivity and reimbursement per visit — into specific next actions with owners and timelines.",
    ],
    features: [
      { title: "Monthly financial summaries", description: "Charges, payments, adjustments, write-offs and net collections with trend lines." },
      { title: "A/R aging analysis", description: "Bucketed aging by payer, provider and service line." },
      { title: "Denial trend reporting", description: "CARC/RARC analysis, payer behavior and prevention priorities." },
      { title: "Productivity dashboards", description: "Provider-level volume, reimbursement and documentation patterns." },
      { title: "Reimbursement analysis", description: "Allowed amounts versus contracted rates and Medicare benchmarks." },
      { title: "Live KPI view", description: "Clean claim rate, days in A/R, charge lag and collections in real time." },
    ],
    benefits: [
      "Decisions based on data, not guesswork",
      "Earlier detection of payer problems",
      "Better payer contract conversations",
      "Provider-level accountability",
      "Board-ready reporting",
    ],
    deliverables: [
      "Monthly close package",
      "Live KPI dashboard",
      "Denial trend analysis",
      "Quarterly strategy review",
      "Custom report requests",
    ],
    process: [
      { title: "Define", description: "Agree the KPIs that matter for your specialty and goals." },
      { title: "Instrument", description: "Map data sources and build reporting views." },
      { title: "Review", description: "Monthly walkthrough with clear takeaways." },
      { title: "Act", description: "Assign actions and track improvement quarter over quarter." },
    ],
    metrics: [
      { label: "Reporting cadence", value: "Monthly" },
      { label: "Dashboard", value: "Available on request" },
      { label: "Review call", value: "Monthly" },
    ],
    faqs: [
      { q: "Can we get reporting more often than monthly?", a: "Yes. Your live dashboard is always available, and weekly snapshots can be scheduled for practices managing a transition or recovery project." },
      { q: "Does reporting include provider-level detail?", a: "Yes. Reimbursement per encounter, volume, charge lag and coding patterns can be broken out by provider where your EHR supports it." },
      { q: "Can you review our payer contracts?", a: "We compare allowed amounts to contracted rates and highlight underpayments and unfavorable terms to raise at renewal." },
    ],
    idealFor: ["Physician-owned groups", "Boards & investors", "Multi-location practices", "Value-based care teams"],
    primaryKeyword: "medical billing financial reporting",
    image: "/images/trupaid-technology.jpg",
  },
  {
    slug: "patient-helpdesk",
    title: "Patient Helpdesk & Billing Support",
    shortTitle: "Patient Helpdesk",
    icon: "Headset",
    tagline: "Patient billing answers that protect your reputation.",
    summary:
      "A non-sensitive callback-request form for billing questions. This website does not provide a patient portal, statement lookup or payment processing.",
    overview: [
      "Patients should contact the provider billing office listed on their statement for account-specific answers. This website can collect a non-sensitive callback request for review; it cannot retrieve patient accounts or process payments.",
      "Do not enter health, statement, insurance or account details into this general website form. For payment instructions, use the provider's official contact information and approved payment channels.",
    ],
    features: [
      { title: "Callback request form", description: "A non-sensitive request can be submitted for review. Contact the provider's billing office for account-specific assistance." },
      { title: "Contact guidance", description: "Help patients find the billing contact identified by their provider." },
      { title: "Clear service boundary", description: "No patient account lookup, statement retrieval or payment processing on this website." },
    ],
    benefits: [
      "A clear next step for patients with statement questions",
      "A callback request can be submitted without statement or health information",
      "No unnecessary health or billing data collected in this form",
    ],
    deliverables: [
      "Non-sensitive callback request intake",
      "Account-specific questions directed to the provider contact printed on the patient's statement",
      "No statement retrieval, portal access or payment processing on this website",
    ],
    process: [
      { title: "Use provider contact details", description: "For account-specific help, patients should call the billing office on their statement." },
      { title: "Request a callback", description: "Submit contact details only; do not add a statement number, medical or insurance information." },
      { title: "Request review", description: "The form stores a callback request; response timing and availability are not guaranteed by this website." },
      { title: "Use official payment channels", description: "Payment instructions and account-specific help come from the provider, not this website." },
    ],

    metrics: [
      { label: "Statement lookup", value: "Not available" },
      { label: "Online payment", value: "Not available" },
      { label: "Callback form", value: "Contact details only" },
    ],
    faqs: [
      { q: "How are patient callback requests handled?", a: "The form stores a callback request for review. It does not connect to provider records or guarantee a response time. For account-specific answers, contact the provider billing office shown on the statement." },
      { q: "Can patients pay or look up an account here?", a: "No. This website does not provide patient account lookup, statement retrieval or payment processing. Patients should use the provider's official contact information and approved payment channels." },
    ],
    idealFor: ["Practices with high call volume", "Small front-office teams", "Multi-site groups", "Patient-pay heavy specialties"],
    primaryKeyword: "patient billing support services",
    image: "/images/trupaid-helpdesk.jpg",
  },
  {
    slug: "denial-management-appeals",
    title: "Denial Management & Appeals",
    shortTitle: "Denial Management",
    icon: "ShieldAlert",
    tagline: "Every denial gets a reason, an owner and a deadline.",
    summary:
      "Denial triage, root-cause analysis and appeals — so preventable denials stop recurring and appealable ones get filed in time.",
    overview: [
      "A denial can reflect a front-end issue as well as a payer or documentation issue. Categorize the reason, assign an owner and decide whether to correct, resubmit or appeal before the applicable deadline.",
      "Where included in scope, denial analysis can group reasons using available remittance data and help the practice review possible registration, coding, authorization or documentation workflow changes. The data and any proposed change require review with the practice; no denial outcome or reduction is guaranteed.",
    ],
    features: [
      { title: "Documented denial triage", description: "Denials can be categorized and assigned to an owner according to the agreed scope and turnaround targets." },
      { title: "Appeals with documentation", description: "Appeals filed with the clinical support and coding rationale the payer requires." },
      { title: "Corrected claims and resubmission", description: "Where the fix is a corrected claim rather than an appeal, it is resubmitted promptly." },
      { title: "Payer escalation", description: "Persistent payer behaviour is escalated with documented reference numbers and supervisor contacts." },
      { title: "Root-cause reporting", description: "Denials grouped into reason families with the preventable share identified." },
      { title: "Feedback to coders and front desk", description: "Findings fed back into charge capture, documentation guidance and registration workflows." },
    ],
    benefits: [
      "Appeal windows no longer missed",
      "Denials fixed at the source instead of recurring",
      "Documented follow-up for every denied claim",
      "Clear visibility of which payer denies what",
      "Fewer write-offs caused by inaction",
    ],
    deliverables: [
      "Denial reason dashboard",
      "Appeal log with outcomes and reference numbers",
      "Preventable-denial analysis",
      "Payer escalation contact list",
      "Monthly findings review",
    ],
    process: [
      { title: "Categorise", description: "Group denials by CARC/RARC reason family and dollar value." },
      { title: "Triage", description: "Assign owner, deadline and the correct route — appeal, correction or write-off decision." },
      { title: "Resolve", description: "File appeals, resubmit corrected claims, escalate non-response." },
      { title: "Prevent", description: "Feed root causes back into coding, registration and documentation." },
    ],
    metrics: [
      { label: "Denial triage", value: "Target agreed in writing" },
      { label: "Appeal timing", value: "Agreed per scope and payer deadlines" },
      { label: "Write-offs", value: "Only with your approval" },
    ],
    faqs: [
      { q: "Do you appeal every denial?", a: "No. We evaluate each denial on its merits and on the cost of the appeal. Where an appeal is not supportable we will say so and document why, with a recommended write-off decision for your approval." },
      { q: "Can you work denials from a previous billing company?", a: "Yes. We can review denied claims left behind, identify which are still inside an appeal or filing window, and work those in priority order." },
      { q: "How do you stop the same denial recurring?", a: "Every denial is categorised. We review the largest preventable categories with your team monthly and make a specific change — a documentation template, a registration question, a coding rule — then measure whether that category falls." },
    ],
    idealFor: ["High-denial specialties", "Practices leaving a biller", "Multi-payer groups", "Practices with no denial reporting"],
    primaryKeyword: "medical billing denial management",
    image: "/images/trupaid-analytics.jpg",
  },
  {
    slug: "ar-management",
    title: "Accounts Receivable Management",
    shortTitle: "A/R Management",
    icon: "ChartColumnIncreasing",
    tagline: "A/R worked by age, value and payer behaviour — not sat on.",
    summary:
      "Structured A/R follow-up and aged-balance recovery with documented outreach, escalation and reporting.",
    overview: [
      "Most practices do not have an A/R problem so much as a follow-up problem. We work open balances in priority order — age, dollar value and payer behaviour — with documented payer contact and clear next-action dates rather than waiting for the next remittance.",
      "Where aged balances are left over from a previous biller, we run a separate recovery project: segment first, prioritise claims still inside a filing or appeal window, then report recovered dollars against the segmented baseline so the work is measurable.",
    ],
    features: [
      { title: "Ageing bucket ownership", description: "30/60/90/120+ queues with named ownership and daily work targets." },
      { title: "Payer follow-up with documentation", description: "Calls and portal checks recorded with reference numbers and next action dates." },
      { title: "Old A/R recovery project", description: "A time-boxed clean-up of aged balances left by a previous billing arrangement." },
      { title: "Unapplied and credit balance review", description: "Unmatched payments and credit balances investigated rather than written off." },
      { title: "Underpayment identification", description: "Allowed amounts compared with loaded fee schedules to catch short-pays." },
      { title: "Patient billing callbacks", description: "Callback requests routed to the appropriate billing office." },
    ],
    benefits: [
      "Fewer claims lost to inaction",
      "Documented follow-up on every worked balance",
      "Recovered dollars reported against a baseline",
      "Cleaner ledger at month end",
      "Clear view of which payers slow-walk claims",
    ],
    deliverables: [
      "Weekly A/R ageing report",
      "Follow-up activity log with reference numbers",
      "Old A/R recovery tracker",
      "Underpayment variance report",
      "Write-off recommendations for approval",
    ],
    process: [
      { title: "Segment", description: "Rank the book by age, value, payer and denial reason." },
      { title: "Work", description: "Follow-up, corrected claims, appeals and payer escalation." },
      { title: "Resolve", description: "Payment, reprocessing, or a documented write-off recommendation." },
      { title: "Report", description: "Recovered dollars against baseline, with ageing movement each week." },
    ],
    metrics: [
      { label: "Work queue", value: "Daily" },
      { label: "Denial triage", value: "Target agreed in writing" },
      { label: "Write-offs", value: "Only with your approval" },
    ],
    faqs: [
      { q: "Can you take over A/R another company left behind?", a: "Yes — that is one of the most common projects we run. We segment the ageing book first, work claims that are still inside a filing or appeal window, and report recovered dollars against that baseline." },
      { q: "How quickly do you start following up on a claim?", a: "Claims without a payer response are worked from the ageing queue on a documented schedule. The exact timing is agreed with you during onboarding so it matches your payers' behaviour." },
      { q: "Do you write off balances?", a: "Not without your approval. Any write-off recommendation includes the follow-up history, the payer response and the reasoning." },
    ],
    idealFor: ["High days in A/R", "Post-transition cleanups", "Practices switching billers", "Groups with ageing backlogs"],
    primaryKeyword: "accounts receivable management medical billing",
    image: "/images/trupaid-revenue-team.jpg",
  },
  {
    slug: "eligibility-verification",
    title: "Insurance Eligibility & Benefits Verification",
    shortTitle: "Eligibility & Benefits",
    icon: "ShieldCheck",
    tagline: "Know coverage before the visit — not after the denial.",
    summary:
      "Real-time eligibility and benefits checks that surface coverage, copays, deductibles and authorisation needs before the appointment.",
    overview: [
      "Eligibility denials are the cheapest denials to prevent and the most frustrating to discover weeks later. We verify coverage before the visit and surface what the patient will owe — copay, deductible remaining, coinsurance — where your schedulers and front desk can act on it.",
      "For specialty practices we also check whether the payer requires prior authorisation or a referral for the scheduled service, and whether the patient's plan has any visit or frequency limits that will affect reimbursement.",
    ],
    features: [
      { title: "Pre-visit eligibility checks", description: "Coverage status, plan type and effective dates confirmed before the appointment." },
      { title: "Benefit breakdown", description: "Copay, deductible remaining, coinsurance and out-of-pocket maximum clarified." },
      { title: "Authorisation and referral flags", description: "Services requiring prior authorisation or a referral are flagged before scheduling." },
      { title: "Coordination of benefits review", description: "Multiple-payer situations reviewed so the correct primary is billed." },
      { title: "Patient estimates", description: "Clear estimates so patients know their responsibility before the visit." },
      { title: "Retroactive eligibility", description: "Coverage effective after the date of service handled so claims are not written off prematurely." },
    ],
    benefits: [
      "Fewer eligibility-related denials",
      "Patients arrive knowing their responsibility",
      "Front desk freed from hold-time checks",
      "Authorisation needs caught before the service",
      "Smoother point-of-service collections",
    ],
    deliverables: [
      "Daily eligibility verification log",
      "Authorisation requirement notes by payer",
      "Patient estimate support",
      "COB review findings",
      "Eligibility denial analysis",
    ],
    process: [
      { title: "Verify", description: "Check eligibility and benefits for scheduled patients." },
      { title: "Flag", description: "Highlight authorisation, referral or frequency requirements." },
      { title: "Communicate", description: "Share findings with your scheduler and front desk." },
      { title: "Track", description: "Log eligibility-related denials to improve the front-end workflow." },
    ],
    metrics: [
      { label: "Verification timing", value: "Before the visit" },
      { label: "Payer response", value: "Real-time eligibility" },
      { label: "Authorisation flags", value: "At scheduling" },
    ],
    faqs: [
      { q: "Is this available without full revenue cycle management?", a: "Yes. Eligibility verification can be scoped as a standalone front-end service, or bundled with billing so the verification informs the claim." },
      { q: "How do you handle retroactive coverage?", a: "If a patient's cover is effective after the date of service, we re-bill the claim to the payer rather than moving the balance to the patient prematurely." },
      { q: "Who communicates the patient's responsibility?", a: "We provide the detailed breakdown and, if you prefer, a patient-friendly summary. Your team keeps control of the conversation at the desk, or our patient helpdesk can handle it." },
    ],
    idealFor: ["High-deductible patient mix", "Urgent care and walk-in volume", "Surgical practices", "Front-desk teams under pressure"],
    primaryKeyword: "insurance eligibility verification services",
    image: "/images/trupaid-clinic.jpg",
  },
  {
    slug: "prior-authorization",
    title: "Prior Authorization Support",
    shortTitle: "Prior Authorization",
    icon: "ClipboardCheck",
    tagline: "Authorisations tracked by unit and expiry — not assumed.",
    summary:
      "Prior authorisation initiation, tracking and expiry management for services, drugs and procedures that require payer approval.",
    overview: [
      "Authorisations fail quietly: they expire, units run out, the rendering provider is not listed, or the service the lexicographer approved differs from what was performed. We track authorisations at the service level with units remaining and expiry dates so the claim is never submitted on a false assumption.",
      "Where your clinical team needs to supply documentation, we identify exactly what the payer requires and make the request once — rather than discovering the gap through a denial.",
    ],
    features: [
      { title: "Authorisation initiation", description: "Requests submitted to the payer with the clinical documentation required." },
      { title: "Unit and expiry tracking", description: "Authorisations tracked by service, units remaining and expiry date." },
      { title: "Payer requirement research", description: "We identify what each payer requires before a request is submitted." },
      { title: "Rendering provider verification", description: "Confirmation that the provider and location on the authorisation match the claim." },
      { title: "Expiry alerts", description: "Advance notice where an authorisation is approaching its end date or unit limit." },
      { title: "Denial follow-up", description: "Authorisation denials reviewed for retro-authorisation where the payer allows it." },
    ],
    benefits: [
      "Fewer authorisation denials",
      "Services not performed without valid authorisation",
      "Documented payer requirement history",
      "Reduced back-and-forth with the clinical team",
      "Clear tracking for high-cost services",
    ],
    deliverables: [
      "Authorisation tracking log",
      "Expiry and unit alerts",
      "Payer requirement matrix",
      "Retro-authorisation follow-up",
      "Monthly authorisation status summary",
    ],
    process: [
      { title: "Request", description: "Submit the authorisation with required clinical support." },
      { title: "Track", description: "Monitor status, units and expiry dates." },
      { title: "Alert", description: "Notify your team early where extension or renewal is needed." },
      { title: "Verify", description: "Confirm the authorisation matches the claim before submission." },
    ],
    metrics: [
      { label: "Tracking", value: "By service, units, expiry" },
      { label: "Expiry alerts", value: "Ahead of end date" },
      { label: "Matching", value: "Verified at claim time" },
    ],
    faqs: [
      { q: "Do you obtain authorisations or just track them?", a: "We can handle either. Most clients ask us to initiate the request with the documentation your clinical team supplies, then track it through to approval and expiry." },
      { q: "What about drugs and infusions?", a: "Those are tracked with the same rigour — by regimen, units and expiry — and cross-checked against the J-code billed, because unit errors on drug claims are expensive denials." },
      { q: "Can you help if a service was performed without authorisation?", a: "Where the payer allows retro-authorisation we will pursue it. Where it does not, we document the position and recommend the appropriate course rather than repeatedly resubmitting." },
    ],
    idealFor: ["Cardiology and imaging", "Oncology and infusion", "Behavioral health session limits", "Surgical practices"],
    primaryKeyword: "prior authorization services",
    image: "/images/trupaid-credentialing.jpg",
  },
];

export { specialtyGroups } from "@/lib/specialties";
export type { Specialty, SpecialtyFaq } from "@/lib/specialties";

/** Pricing-page decision factors; not a published package or promise of inclusion. */
export const pricingFactors = [
  { title: "Work included", detail: "Which listed revenue-cycle functions are in scope, and which remain with the practice or another vendor?" },
  { title: "Practice profile", detail: "Specialty mix, provider and location count, claim volume, payer mix, and existing staffing shape the work." },
  { title: "Starting inventory", detail: "New claims, unresolved denials, aged A/R, enrollment tasks, and transition work may require different scope." },
  { title: "Systems and handoffs", detail: "The current EHR/PM, clearinghouse, remittance workflow, access model, and practice-side responsibilities need review." },
  { title: "Reporting and review", detail: "Agree which measures, source reports, cadence, owners, and escalation paths are practical for the engagement." },
];

export const pricingFaqs = [
  { q: "Does the website publish a rate or a standard package?", a: "No. TruPaid does not publish a confirmed rate card or universally applicable package here. The scope and commercial terms need to be discussed and documented for the practice." },
  { q: "What information helps scope a conversation?", a: "A high-level description of your specialty, provider and location count, payer mix, systems, current staffing, and the workflows you want help with is enough for an initial discussion. Do not send patient names, dates of birth, claim screenshots, or other PHI through this marketing form." },
  { q: "Can I ask about one service rather than full RCM?", a: "Yes. Ask about a listed service such as credentialing, coding, A/R follow-up, eligibility, prior authorization, or reporting. Whether a standalone engagement is available and what it includes must be confirmed in writing." },
  { q: "Are setup fees, contract length, and notice periods fixed?", a: "Those terms are not confirmed on this page. Ask TruPaid to document any setup charges, minimum term, renewal, termination notice, pass-through costs, and exclusions in a written proposal and agreement." },
  { q: "What determines the fee?", a: "Scope, claim and encounter volume, specialty and payer mix, coding or enrollment complexity, historical A/R, systems, and practice-side responsibilities are reasonable items to review. The actual pricing model and fee must be confirmed by TruPaid." },
  { q: "Should I share patient data to get a quote?", a: "No patient-level information is needed through the public marketing form. Share only non-identifying operational context initially. If an assessment later requires PHI, discuss secure transfer, access controls, and the BAA before any PHI is provided." },
];

/**
 * Client testimonials.
 *
 * Intentionally EMPTY. Four testimonials were previously published with invented
 * names and outcome metrics; those have been removed. Add entries here only after
 * the client has approved publication of the exact wording.
 */
export const testimonials: {
  quote: string;
  name: string;
  role: string;
  initials: string;
  rating: number;
  metric: string;
}[] = [];

export const compliance = [
  { title: "Business associate agreement", description: "A BAA is signed before protected health information is shared.", icon: "Lock" },
  { title: "Payment handling", description: "Any payment workflow and the applicable PCI-validated processor are confirmed before use; TruPaid does not claim a PCI certification.", icon: "CreditCard" },
  { title: "Scoped access", description: "Access requirements and permitted workflows are agreed before system access is granted.", icon: "ShieldCheck" },
  { title: "Practice-specific requirements", description: "Security, privacy and payer requirements are reviewed as part of defining the engagement.", icon: "ScanSearch" },
];

export const ehrSystems = [
  "Athenahealth",
  "Epic",
  "eClinicalWorks",
  "AdvancedMD",
  "DrChrono",
  "NextGen",
  "Kareo / Tebra",
  "TherapyNotes",
  "SimplePractice",
  "Allscripts",
  "Cerner",
  "CollaborateMD",
];

export const providerFaqs = [
  {
    q: "Which specialties do you support?",
    a: "We handle major medical and surgical specialties including primary care, internal medicine, cardiology, orthopedics, behavioral health, pediatrics, dermatology, pain management, physical therapy and telemedicine, plus general multi-specialty groups.",
  },
  {
    q: "Do you work with all insurance companies?",
    a: "Yes. We submit claims to Medicare, Medicaid, commercial payers, workers' compensation and auto/liability carriers, and follow each payer's specific rules.",
  },
  {
    q: "What software and EHR do you support?",
    a: "System fit depends on the exact EHR or practice-management product, version, workflow and access model. Share the product name only, then confirm compatibility and any required permissions with TruPaid before planning an engagement. A product name shown in the directory is not a compatibility guarantee.",
  },
  {
    q: "Will TruPaid sign a business associate agreement before PHI access?",
    a: "Yes. TruPaid will sign a business associate agreement before receiving protected health information. Confirm the security controls and procedures directly with the company before sharing any PHI.",
  },
  {
    q: "What contract term or setup fees should we expect?",
    a: "Terms, onboarding or setup fees, third-party costs and project pricing depend on the engagement. Ask for each item to be listed in the written proposal and agreement before deciding.",
  },
  {
    q: "How does pricing work?",
    a: "Common industry models include a percentage of collections, flat fee, per-claim fee or project fee. TruPaid's specific scope, pricing model, setup costs and any pass-through expenses should be confirmed in a written proposal.",
  },
  {
    q: "What happens to our data if an engagement ends?",
    a: "The services agreement and BAA should define data ownership, export format, access during transition, retention or destruction, timing, responsibilities and any fees. Confirm each item in writing before work begins.",
  },
  {
    q: "Can you work with our in-house biller?",
    a: "Yes. Many practices use us for coding, denials, credentialing or overflow while keeping an internal biller for day-to-day work.",
  },
  {
    q: "How do you report performance?",
    a: "You get a live dashboard plus a monthly financial summary covering clean claim rate, days in A/R, denials, collections and provider-level detail, with a review call.",
  },
];

export const patientFaqs = [
  {
    q: "Can I look up my statement on this website?",
    a: "No. TruPaid does not currently connect to provider billing systems, so online statement lookup is not available. Contact the billing office listed on your statement.",
  },
  {
    q: "Can I pay my bill here?",
    a: "No. This website does not process patient payments. Please use the payment instructions printed on your provider's statement or contact that billing office directly.",
  },
  {
    q: "Can TruPaid call me about a billing question?",
    a: "You can request a callback through our patient helpdesk. Please share only your contact details and a suitable time; do not submit medical, insurance or statement information through this form.",
  },
  {
    q: "What if I have a clinical question or need medical records?",
    a: "Please contact your healthcare provider directly. TruPaid provides billing support and cannot answer clinical questions or provide medical records.",
  },
  {
    q: "What information should I avoid sending online?",
    a: "Do not submit dates of birth, statement or account numbers, diagnoses, insurance identifiers, Social Security numbers, payment card details or other medical information through this website.",
  },
];

export const resources = [
  { title: "Request a Billing Review", description: "See where your revenue cycle is leaking — in about three minutes.", href: "/request-billing-review", icon: "SearchCheck" },
  { title: "Patient helpdesk", description: "Request a callback or find the right provider billing office.", href: "/patient-helpdesk", icon: "Headset" },
  { title: "Insights & blog", description: "Practical RCM playbooks, payer updates and specialty guides.", href: "/blog", icon: "Newspaper" },
  { title: "Provider FAQ", description: "Straight answers on onboarding, pricing, security and reporting.", href: "/faq", icon: "MessageCircleQuestion" },
];

export const images = {
  heroDoctor:
    "/images/trupaid-cardiology.jpg",
  doctorTablet:
    "/images/trupaid-technology.jpg",
  consultation:
    "/images/trupaid-clinic.jpg",
  teamDesk:
    "/images/trupaid-revenue-team.jpg",
  financeTeam:
    "/images/trupaid-analytics.jpg",
  workspace:
    "/images/trupaid-technology.jpg",
  charts:
    "/images/trupaid-analytics.jpg",
  meeting:
    "/images/trupaid-revenue-team.jpg",
  doctorPatient:
    "/images/trupaid-clinic.jpg",
  frontDesk:
    "/images/trupaid-helpdesk.jpg",
  billingTeam: "/images/trupaid-revenue-team.jpg",
  claimReview: "/images/trupaid-analytics.jpg",
  teamCollab: "/images/trupaid-revenue-team.jpg",
  analysisDesk: "/images/trupaid-technology.jpg",
  analyticsMeeting: "/images/trupaid-analytics.jpg",
  chartsDesk: "/images/trupaid-technology.jpg",
  clinicConsult: "/images/trupaid-cardiology.jpg",
  patientVisit: "/images/trupaid-clinic.jpg",
  doctorDocs: "/images/trupaid-credentialing.jpg",
  clinicReception: "/images/trupaid-helpdesk.jpg",
  careTeamWide: "/images/trupaid-revenue-team.jpg",
  consultRoom: "/images/trupaid-clinic.jpg",
};

export const serviceOptions = [
  ...services.map((s) => s.shortTitle),
  "Credentialing only",
  "Coding audit",
  "Old A/R recovery",
  "Patient helpdesk",
  "Not sure yet",
];

export const monthlyClaimOptions = [
  "Under 250",
  "250 – 750",
  "750 – 2,000",
  "2,000 – 5,000",
  "5,000+",
  "Not sure",
];

export const specialtyOptions = [
  ...specialtyGroups.map((s) => s.name),
  "Multi-specialty",
  "Other",
];
