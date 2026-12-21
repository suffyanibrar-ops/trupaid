import { businessFacts } from "@/lib/business-facts";
import { specialtyGroups } from "@/lib/specialties";

export const company = {
  name: businessFacts.brandName,
  shortName: businessFacts.shortName,
  legalName: businessFacts.legalName,
  tagline: "Your partner in revenue integrity.",
  description:
    "TruPaid Billing is a US medical billing and revenue cycle management (RCM) partner for healthcare providers. We combine billing specialists and transparent reporting to help practices get claims submitted accurately, followed up consistently and reported clearly.",
  phone: businessFacts.contact.primaryPhone,
  phoneHref: businessFacts.contact.primaryPhoneHref,
  altPhone: businessFacts.contact.secondaryPhone,
  email: businessFacts.contact.salesEmail,
  supportEmail: businessFacts.contact.supportEmail,
  address: businessFacts.contact.address,
  hours: `${businessFacts.contact.hours} · ${businessFacts.contact.afterHours.toLowerCase()}`,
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
      { label: "Results & Case Studies", href: "/case-studies", description: "How we measure improvement" },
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
    value: "48–72 hrs",
    label: "Typical onboarding window",
    detail: "From documents and EHR access to live billing, as stated in our service FAQ",
  },
  {
    value: "Across the United States",
    label: "Providers supported nationally",
    detail: "Medicare, Medicaid, commercial payers and workers' compensation",
  },
  {
    value: "Major EHRs",
    label: "We work inside your systems",
    detail: "Athenahealth, Epic, eClinicalWorks, AdvancedMD, DrChrono, NextGen and others",
  },
  {
    value: "24/7 stated",
    label: "Round-the-clock support posture",
    detail: "Business-hours team with urgent escalation after hours",
  },
];

export const trustChips = [
  "HIPAA business associate agreement before PHI access",
  "PCI DSS aligned",
  "US-based leadership",
  "No long-term contracts",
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
    short: "Clean claims, compliant coding.",
    icon: "Target",
    description:
      "Clean claims and compliant coding. Every charge, modifier and payer rule is verified before a claim leaves our desk.",
  },
  {
    title: "Transparency",
    short: "Reporting you can read.",
    icon: "Eye",
    description:
      "Clear reporting and open communication. You see the same dashboards, aging buckets and denial reasons we do.",
  },
  {
    title: "Efficiency",
    short: "Daily queues, not month-end scrambles.",
    icon: "Zap",
    description:
      "Faster turnaround and healthier cash flow through daily work queues instead of month-end fire drills.",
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
    short: "A named lead who knows your payers.",
    icon: "HeartHandshake",
    description:
      "Dedicated help for providers and patients, with a named account manager who knows your specialty and payers.",
  },
];

export const differentiators = [
  {
    title: "A dedicated team, not a shared queue",
    short: "A named lead, coder and A/R specialist on your account.",
    description:
      "A billing lead coordinates the workflows and reporting agreed for each engagement.",
    icon: "Users",
  },
  {
    title: "Coding and billing under one roof",
    short: "One workflow, so denials are fixed at the source.",
    description:
      "Coding, charge entry, posting and follow-up share one workflow, so denials are fixed at the source instead of re-worked later.",
    icon: "GitBranch",
  },
  {
    title: "Denials worked to zero, not to a report",
    short: "Root-cause analysis with payer-specific appeals.",
    description:
      "Root-cause analysis on every denial family, with payer-specific appeal templates and prevention rules fed back to the team.",
    icon: "ShieldCheck",
  },
  {
    title: "You keep your EHR — we adapt",
    short: "Athenahealth, Epic, eClinicalWorks, DrChrono and more.",
    description:
      "Athenahealth, Epic, eClinicalWorks, AdvancedMD, DrChrono, NextGen, Kareo, TherapyNotes and more. No rip-and-replace.",
    icon: "Plug",
  },
  {
    title: "Reporting a physician can act on",
    short: "Clean claims, A/R ageing and denial trends, explained plainly.",
    description:
      "Monthly financial summaries, A/R aging, denial trends, provider productivity and payer mix — explained in plain English.",
    icon: "LineChart",
  },
  {
    title: "Patient-first billing support",
    short: "Statements and payment questions handled by a trained team.",
    description:
      "Patient callback requests can be routed to the appropriate billing office; online account lookup and payments are not currently available.",
    icon: "Headset",
  },
];

export const processSteps = [
  {
    step: "01",
    title: "Free revenue assessment",
    duration: "Day 0",
    description:
      "We review your last 90 days of claims, A/R aging, denials, fee schedules and credentialing status. You receive a written findings summary — no obligation, no access required to start.",
    bullets: ["Claims & denial review", "A/R aging analysis", "Payer contract check", "Recovery estimate"],
    icon: "SearchCheck",
  },
  {
    step: "02",
    title: "Onboarding & integration",
    duration: "48–72 hours",
    description:
      "Sign the agreement, connect EHR/PM access with role-based permissions, and meet your named billing lead. We map your payers, fee schedules and workflows before the first claim.",
    bullets: ["BAA + secure access", "Workflow mapping", "Payer & fee schedule setup", "Kickoff with your lead"],
    icon: "Plug",
  },
  {
    step: "03",
    title: "Live revenue cycle management",
    duration: "Week 1 onward",
    description:
      "Eligibility, charge capture, coding, scrubbing, submission, posting, denial management and patient statements run on daily queues with documented turnaround targets.",
    bullets: ["Clean claim submission", "Daily payment posting", "Denial & A/R follow-up", "Patient helpdesk"],
    icon: "Activity",
  },
  {
    step: "04",
    title: "Report, review, optimize",
    duration: "Monthly + real time",
    description:
      "Your dashboard stays current; monthly reviews translate the numbers into actions — documentation improvements, payer escalations, fee schedule changes and workflow fixes.",
    bullets: ["Live KPI dashboard", "Monthly review call", "Coding education", "Recovery roadmap"],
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
      "Unlike a shared call-center model, every practice works with a named billing lead, coding specialist and A/R specialist. They learn your providers' documentation style, your top payers and your fee schedules, which is where sustainable clean-claim performance actually comes from.",
    ],
    features: [
      { title: "Eligibility & benefits verification", description: "Real-time checks on coverage, copays, deductibles and prior-auth requirements before the visit." },
      { title: "Charge capture & claim scrubbing", description: "Coding, modifier and payer-rule validation on every claim before submission." },
      { title: "Clean claim submission", description: "Electronic submission with clearinghouse validation and rejection triage inside 24 hours." },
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
      { label: "Onboarding", value: "48–72 hrs" },
      { label: "Charge entry target", value: "Same day" },
      { label: "Denial triage", value: "Within 48 hrs" },
    ],
    faqs: [
      { q: "Do we have to switch EHR or practice management software?", a: "No. We work inside your existing system with role-based access. If you are unhappy with your current platform we can advise, but changing software is never a requirement." },
      { q: "Is there a minimum practice size?", a: "We support solo providers, independent groups and multi-location practices. Pricing scales with collections, and onboarding is the same whether you bill 80 or 8,000 claims a month." },
      { q: "How is pricing structured?", a: "Most practices choose a percentage of monthly collections with no setup fee and no long-term contract. Flat-fee and project-based options are available for coding or A/R cleanup work." },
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
      { label: "Application tracking", value: "100% logged" },
      { label: "CAQH attestation", value: "Tracked on schedule" },
      { label: "Expirables monitoring", value: "Before lapse" },
    ],
    faqs: [
      { q: "How early should a new provider start credentialing?", a: "Ideally 90–120 days before their start date. Commercial approvals commonly take 60–90 days, and Medicare and some state Medicaid programs can take longer." },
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
      "Coding turnaround under 48 hours",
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
      { label: "Coding turnaround target", value: "Within 48 hrs" },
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
      { label: "Denial triage", value: "Within 48 hrs" },
      { label: "Appeal target", value: "≤7 business days" },
      { label: "Aged A/R work", value: "By age, value, payer" },
    ],
    faqs: [
      { q: "Can you clean up A/R from a previous billing company?", a: "Yes. Old A/R recovery is one of our most requested projects. We quantify the recoverable pool, work it in priority order and report recovered dollars separately." },
      { q: "How quickly do you appeal denials?", a: "Denials are triaged within 48 hours and appeals are typically filed within 7 business days, or sooner when payer appeal windows are tight." },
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
      "Callback requests can be routed to the right provider billing office. Online lookup and payment are not currently available.",
    overview: [
      "When a patient has a billing question, they should contact the provider billing office listed on their statement. This website can accept a callback request but does not retrieve patient accounts or process payments.",
      "Online account lookup and payment are not available. Callback requests should include contact details only; never submit patient health or billing account information here.",
    ],
    features: [
      { title: "Callback routing", description: "Help patients reach the billing office identified by their provider." },
      { title: "Payment questions", description: "Patients are directed to their provider billing office for payment instructions." },
      { title: "Contact guidance", description: "Help patients identify the appropriate billing contact for their question." },
      { title: "Multi-channel support", description: "Phone, secure message and callback requests routed to one queue." },
      { title: "Refund & credit handling", description: "Escalation of credit balances and refund requests per policy." },
      { title: "Escalation management", description: "Relief for distressed patients, documented and routed appropriately." },
    ],
    benefits: [
      "Front desk and clinical staff freed up",
      "Higher patient collections",
      "Fewer complaints and escalations",
      "Consistent patient communication",
      "Business associate agreement before any PHI access",
    ],
    deliverables: [
      "Dedicated helpdesk number & email",
      "Documented call dispositions",
      "Payment plan reporting",
      "Patient feedback themes",
      "Monthly support summary",
    ],
    process: [
      { title: "Listen", description: "Understand the patient's concern and verify identity securely." },
      { title: "Explain", description: "Walk through charges, insurance and balances clearly." },
      { title: "Resolve", description: "Take payment, set a plan or route the issue internally." },
      { title: "Document", description: "Log the interaction and follow-up commitments." },
    ],
    metrics: [
      { label: "Statements", value: "Plain-language" },
      { label: "Support", value: "Callback request" },
      { label: "Team training", value: "billing support" },
    ],
    faqs: [
      { q: "Will patients know they are speaking with a third party?", a: "We identify ourselves according to your practice's preference and always represent your brand policies. Scripts and disclosures are agreed during onboarding." },
      { q: "Do you handle payment collection?", a: "Yes, within your financial policy and using your approved payment methods. We do not initiate collections activity without written instruction." },
      { q: "Can patients look up a statement online?", a: "No. The public helpdesk supports callback requests only; online patient account lookup and payment are not available." },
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
      "A denial is not an A/R problem by the time it reaches your ageing report — it is a front-end problem that has already cost you 30 to 45 days. We triage every denial inside 48 hours, assign a reason category and a named owner, then correct, resubmit or appeal while the window is open.",
      "The more valuable output is prevention. Because every denial is categorised by CARC/RARC reason family, we can show you which registration, coding, authorisation or documentation change removes the largest share of denied dollars — and then help you make that change.",
    ],
    features: [
      { title: "48-hour denial triage", description: "Every denial is worked into a category and assigned to an owner within two business days." },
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
      { label: "Denial triage target", value: "Within 48 hrs" },
      { label: "Appeal target", value: "≤7 business days" },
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
      { label: "Denial triage target", value: "Within 48 hrs" },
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

/**
 * Engagement models.
 *
 * No rates are published: pricing depends on specialty, volume, coding scope and
 * credentialing needs, and is confirmed in a written proposal. Any "from" figure
 * previously shown here has been removed (see docs/BUSINESS-FACTS.md).
 */
export const pricingPlans = [
  {
    name: "Billing Essentials",
    price: "Percentage of collections",
    unit: "quoted after review",
    description:
      "For established practices that need reliable claim submission, payment posting and A/R follow-up.",
    features: [
      "Eligibility verification support",
      "Charge entry & claim scrubbing",
      "Electronic claim submission",
      "ERA/EOB payment posting",
      "A/R follow-up",
      "Standard monthly reporting",
      "Email & phone support",
    ],
    cta: "Request a Billing Review",
    featured: false,
    badge: "Solo & small practices",
  },
  {
    name: "Full RCM Partner",
    price: "Percentage of collections",
    unit: "quoted after review",
    description:
      "Our most complete model: a revenue cycle team with coding and denial management included.",
    features: [
      "Everything in Billing Essentials",
      "Certified medical coding",
      "Denial management & appeals",
      "Prior authorisation support",
      "Credentialing support",
      "Patient statement & helpdesk support",
      "Monthly performance review",
    ],
    cta: "Request a Billing Review",
    featured: true,
    badge: "Most chosen",
  },
  {
    name: "Enterprise & Multi-Site",
    price: "Custom scope",
    unit: "for groups and MSOs",
    description:
      "For multi-location groups and specialty networks needing dedicated capacity and custom reporting.",
    features: [
      "Everything in Full RCM Partner",
      "Dedicated billing & coding team",
      "Multi-location / multi-TIN setup",
      "Full credentialing lifecycle",
      "Custom reporting",
      "Payer contract analysis",
      "Quarterly executive reviews",
      "Custom SLAs",
    ],
    cta: "Request a Consultation",
    featured: false,
    badge: "Groups & MSOs",
  },
];

export const pricingAddOns = [
  { name: "Credentialing — new provider", price: "Quoted per payer", note: "Medicare, Medicaid & commercial" },
  { name: "CAQH setup or attestation", price: "Quoted per provider", note: "Includes documentation review" },
  { name: "Coding audit", price: "Quoted by sample size", note: "Includes provider education" },
  { name: "Old A/R recovery", price: "Project or performance-based", note: "Scoped after segmentation" },
  { name: "Patient helpdesk only", price: "Monthly, quoted by volume", note: "billing support team" },
  { name: "Financial reporting only", price: "Monthly, quoted by scope", note: "Custom dashboards & reviews" },
];

export const pricingFaqs = [
  {
    q: "Is there a setup fee?",
    a: "No setup fee for standard billing engagements. We absorb onboarding, payer mapping and system configuration so you can start without capital outlay.",
  },
  {
    q: "Do you require a long-term contract?",
    a: "No. Our standard agreement is month-to-month with a 30-day notice period. We would rather keep your business through performance than paperwork.",
  },
  {
    q: "What determines our percentage rate?",
    a: "Collections volume, claim complexity, coding requirements, credentialing needs and specialty mix. Your quote is confirmed after the free revenue assessment.",
  },
  {
    q: "Who pays for the EHR and clearinghouse?",
    a: "You keep your existing EHR/PM and clearinghouse contracts. We work inside your systems. If you do not have a clearinghouse, we can recommend cost-effective options.",
  },
  {
    q: "What if we only need one service?",
    a: "That is fine. Coding, credentialing, A/R cleanup and patient helpdesk are available as standalone services or bundled with full RCM.",
  },
  {
    q: "How quickly can we start?",
    a: "Once we receive your documents and EHR access, onboarding usually completes in 48–72 hours. Old A/R projects can begin in parallel.",
  },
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
  { title: "HIPAA", description: "Business associate agreements, minimum-necessary access and annual staff training.", icon: "Lock" },
  { title: "PCI DSS aligned", description: "Secure payment handling through PCI-validated processors; we never store card data.", icon: "CreditCard" },
  { title: "Encrypted operations", description: "Encrypted data exchange, role-based permissions and documented access logs.", icon: "ShieldCheck" },
  { title: "Compliance monitoring", description: "Fraud prevention, coding accuracy checks, exclusion screening and audit trails.", icon: "ScanSearch" },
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
    q: "How quickly can we start?",
    a: "Once we receive your documents and EHR access, onboarding can begin within 48–72 hours. Most practices are live on new claims within the first week.",
  },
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
    a: "We work with all major EHR/PM systems and adapt to your existing workflow — Athenahealth, Epic, eClinicalWorks, AdvancedMD, DrChrono, NextGen, Kareo, TherapyNotes and others.",
  },
  {
    q: "Is TruPaid HIPAA business associate agreement before PHI access?",
    a: "TruPaid says it will sign a business associate agreement before receiving protected health information. Confirm security controls and procedures directly with the company before sharing any PHI.",
  },
  {
    q: "Do you have a minimum contract term?",
    a: "No. Standard billing engagements are month-to-month with 30 days' notice. Project work like audits or A/R cleanup is scoped separately.",
  },
  {
    q: "How does pricing work?",
    a: "Most practices choose a percentage of monthly collections with no setup fee. Credentialing, audits and A/R recovery projects can be flat-fee or performance-based.",
  },
  {
    q: "Will we lose access to our data?",
    a: "Never. We work inside your systems, and all data remains yours. If the engagement ends, we support an orderly transition at no additional charge.",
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
