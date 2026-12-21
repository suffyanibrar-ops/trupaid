/**
 * Answer-engine (AEO) question inventory.
 *
 * One central place for the questions U.S. healthcare providers actually ask, so
 * the same question is never answered twice in competing places. Each entry has a
 * single owning URL — the page where the question is *visibly* answered (schema is
 * only emitted on that page, per Google's requirement that structured data match
 * visible content).
 *
 * Funnel stages:
 *   awareness    — "what is this?"
 *   problem      — "why is my revenue leaking?"
 *   solution     — "what service fixes it?"
 *   vendor       — "how do I compare billing partners?"
 *   implementation — "what happens if we switch?"
 *   operations   — "how does it run month to month?"
 */
export type FaqStage = "awareness" | "problem" | "solution" | "vendor" | "implementation" | "operations";

export type FaqEntry = {
  q: string;
  a: string;
  /** Owning page — the only page that displays and marks up this question. */
  owner: string;
  stage: FaqStage;
  /** Related commercial destination, if any. */
  service?: string;
};

export const faqStages: { id: FaqStage; label: string; blurb: string }[] = [
  { id: "awareness", label: "Understanding the basics", blurb: "What medical billing and revenue cycle management actually cover." },
  { id: "problem", label: "Diagnosing the problem", blurb: "Why claims are denied, delayed or stuck in A/R." },
  { id: "solution", label: "Choosing a service", blurb: "Which service addresses the symptom you are seeing." },
  { id: "vendor", label: "Comparing partners", blurb: "Questions worth asking any billing company — including us." },
  { id: "implementation", label: "Switching and onboarding", blurb: "What a transition involves and what can go wrong." },
  { id: "operations", label: "Running month to month", blurb: "Reporting, reviews and day-to-day ownership." },
];

export const faqInventory: FaqEntry[] = [
  /* ------------------------------------------------ awareness */
  {
    q: "What is medical billing?",
    a: "Medical billing is the administrative process of turning a clinical encounter into a paid claim: verifying insurance eligibility, assigning procedure and diagnosis codes from the documentation, submitting the claim to the payer, posting the payment or denial, and pursuing anything left unpaid. Revenue cycle management covers those steps plus the surrounding work — prior authorisation, credentialing and financial reporting.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/medical-billing-rcm",
  },
  {
    q: "What does a medical billing company do?",
    a: "A medical billing company runs part or all of a practice's revenue cycle inside the practice's own EHR and payer contracts. In our engagements that means eligibility and benefits checks, charge entry and coding validation, claim submission, payment posting and reconciliation, denial management, A/R follow-up, patient statements and monthly reporting. Claims are billed under the practice's NPI and its own payer agreements — the billing company is your administrative team, not a party to the payer contract.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/medical-billing-rcm",
  },
  {
    q: "What is revenue cycle management (RCM)?",
    a: "Revenue cycle management is the end-to-end financial process of a patient encounter, from confirming coverage before the visit through coding, claim submission, payment posting, denial resolution and reporting. Each stage depends on the one before it: a claim cannot be paid correctly if eligibility was never verified or the service was never authorised.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/medical-billing-rcm",
  },
  {
    q: "What is the difference between medical billing and medical coding?",
    a: "Coding translates the clinical documentation into the codes a payer requires — CPT, HCPCS and ICD-10-CM. Billing takes those coded charges, validates them against payer rules, submits the claim, posts the response and pursues the balance. Coders decide what the documentation supports; billing follows the claim until it is paid or correctly written off.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/medical-coding",
  },
  {
    q: "What is insurance eligibility verification?",
    a: "Eligibility verification confirms — before the visit — whether a patient's coverage is active, what plan they are on, what their copay, deductible and coinsurance are, and whether the scheduled service needs a referral or prior authorisation. It is usually run at scheduling and again at check-in, because coverage lapses and plan changes happen continuously.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/eligibility-verification",
  },
  {
    q: "What is provider credentialing?",
    a: "Credentialing is the process of enrolling a clinician with each payer so that payer will reimburse their services. It usually involves licence, DEA and malpractice verification, an up-to-date CAQH profile, a commercial or Medicare application, and confirmed group affiliation, service locations and billing TIN linkage. A provider who is not enrolled and effective with a payer generally cannot be paid by that payer.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/credentialing-enrollment",
  },
  {
    q: "What is accounts receivable in medical billing?",
    a: "Accounts receivable is money owed to the practice for services already delivered but not yet paid: insurance A/R (claims awaiting adjudication or in follow-up) and patient A/R (balances after insurance has processed). A/R is tracked by age — 0–30, 31–60, 61–90 and 120+ days — because the older a claim is, the fewer options you have to recover it.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/ar-management",
  },
  {
    q: "What is denial management in medical billing?",
    a: "Denial management is the end-to-end process of handling claims a payer refuses to pay or pays at a reduced amount: identifying the reason from the remittance advice, triage into a reason category, correcting or appealing where the payer is wrong, filing within the appeal window, and fixing the process that caused the denial so it does not recur. It spans both back-end recovery and front-end prevention.",
    owner: "/faq",
    stage: "awareness",
    service: "/services/denial-management-appeals",
  },

  /* ------------------------------------------------ problem */
  {
    q: "Why are medical claims denied?",
    a: "Most denials fall into a handful of families: registration and eligibility errors, missing or expired prior authorisation, coding or medical-necessity issues, timely-filing breaches, and coordination-of-benefits or bundling problems. Payers explain the reason on the remittance advice using CARC and RARC codes. Grouping your denials by those families tells you which team owns the fix.",
    owner: "/faq",
    stage: "problem",
    service: "/services/denial-management-appeals",
  },
  {
    q: "How can a practice reduce claim denials?",
    a: "Work on the front of the cycle as much as the back. Verify eligibility and authorisation needs at scheduling, validate coding and documentation before submission, scrub against payer-specific rules, triage denials within a few days, and review the two or three denial categories causing the most leakage with clinicians each month. Prevention is cheaper than appeal because an appeal also adds weeks to the cycle.",
    owner: "/faq",
    stage: "problem",
    service: "/services/denial-management-appeals",
  },
  {
    q: "Why is my practice's accounts receivable so high?",
    a: "High days in A/R is usually a follow-up problem rather than a coding one: claims are submitted but nobody works them at day 14, denials sit in a queue, or aged balances are never segmented. Check the ageing distribution rather than the average — a healthy book has most of its dollars under 60 days and little beyond 120.",
    owner: "/faq",
    stage: "problem",
    service: "/services/ar-management",
  },
  {
    q: "What are CARC and RARC codes?",
    a: "Claim Adjustment Reason Codes (CARC) and Remittance Advice Remark Codes (RARC) are the standard code sets a payer uses to explain why a claim was paid differently or denied. CARC gives the reason (for example authorisation absent); RARC adds detail. Reading them is how you categorise denials correctly instead of treating every denial as a rework.",
    owner: "/faq",
    stage: "problem",
  },
  {
    q: "What is timely filing and why does it matter?",
    a: "Timely filing is the deadline a payer sets for submitting an initial claim or an appeal. Miss it and reimbursement is usually forfeited regardless of whether the care was covered. Deadlines differ by payer, by plan and sometimes by reason for denial, so the only safe approach is a payer-specific filing calendar and escalating any claim approaching its limit.",
    owner: "/faq",
    stage: "problem",
  },
  {
    q: "Can overdue claims left by a previous billing company be recovered?",
    a: "Often, some of them can. The work is to segment the aged book by payer, dollar value and denial reason before touching anything, then prioritise claims that are still inside a filing or appeal window. Claims that never reached the payer, or were denied for an enrolment gap, are frequently recoverable; anything genuinely past its deadline is documented and recommended for write-off.",
    owner: "/faq",
    stage: "problem",
    service: "/services/ar-management",
  },

  /* ------------------------------------------------ solution */
  {
    q: "Should a medical practice outsource billing or keep it in house?",
    a: "It depends on volume, specialty complexity and whether you can staff a team that will stay. Outsourcing suits practices that cannot absorb a billing lead leaving, want coding and denial management alongside billing, or are losing revenue they cannot see. In-house billing suits practices with stable, experienced staff and simple payer mixes. A third option is a hybrid: an internal biller for day-to-day work plus an outside partner for coding, denials or credentialing.",
    owner: "/faq",
    stage: "solution",
    service: "/services/medical-billing-rcm",
  },
  {
    q: "Can we use one service rather than the whole revenue cycle?",
    a: "Yes. Coding, denial management, A/R cleanup, eligibility and prior authorisation, credentialing and the patient helpdesk can each be engaged on their own, or combined into a full RCM engagement. Many practices start with one and expand once they have seen the reporting.",
    owner: "/faq",
    stage: "solution",
    service: "/services",
  },
  {
    q: "Do you work with our existing EHR?",
    a: "Yes — we work inside your systems rather than replacing them. Our team supports major platforms including Athenahealth, Epic, eClinicalWorks, AdvancedMD, DrChrono, NextGen, Kareo/Tebra and TherapyNotes. Confirm yours during the billing review; the workflow is usually transferable.",
    owner: "/faq",
    stage: "solution",
    service: "/integrations",
  },
  {
    q: "Which specialties do you support?",
    a: "We run specialty-specific billing programmes for primary care, internal medicine, behavioral health, mental health counselling, cardiology, orthopedics, podiatry, physical therapy, occupational therapy, pain management, neurology, dermatology, gastroenterology, urgent care, pediatrics, endocrinology, pulmonology, oncology, obstetrics and gynecology, ophthalmology, ENT, urology, general and vascular surgery, and telehealth. If your specialty is not listed, ask — capability is confirmed before any engagement starts.",
    owner: "/faq",
    stage: "solution",
    service: "/specialties",
  },
  {
    q: "Do you handle Medicare, Medicaid and commercial payers?",
    a: "Yes. Claims are submitted to Medicare, Medicaid, commercial carriers, Medicare Advantage, workers' compensation and auto or liability payers, each with its own rules, portals and deadlines.",
    owner: "/faq",
    stage: "solution",
    service: "/services/medical-billing-rcm",
  },
  {
    q: "How is a medical billing company priced?",
    a: "The common models are a percentage of monthly collections, a flat monthly fee, a per-claim fee, or a project fee for work like an A/R cleanup or coding audit. Percentage-of-collections is the most common for full RCM. We publish the models on our pricing page but not a rate: scope depends on specialty, volume, coding workload and credentialing, so the number is confirmed in a written proposal after the billing review.",
    owner: "/pricing",
    stage: "solution",
    service: "/pricing",
  },

  /* ------------------------------------------------ vendor */
  {
    q: "What should a practice look for in an RCM company?",
    a: "A named contact and the turnaround targets they are held to; reporting you can read; a written answer on who works your inherited A/R; month-to-month terms with your data and payer enrolments staying in your name; a signed business associate agreement before any access is granted; and honesty about what they will not claim. Ask for a sample monthly report before you sign anything.",
    owner: "/why-trupaid",
    stage: "vendor",
  },
  {
    q: "Is there a long-term contract or a setup fee?",
    a: "No setup fee, and our standard billing engagement is month-to-month with 30 days' notice. Project work such as an A/R cleanup or a coding audit is scoped separately.",
    owner: "/pricing",
    stage: "vendor",
  },
  {
    q: "Is TruPaid HIPAA compliant?",
    a: "We work as a HIPAA business associate: we sign a business associate agreement before receiving any protected health information, limit access to the minimum necessary, use role-based individual logins, encrypt data in transit and at rest, and complete annual workforce training. We do not claim HIPAA certification — there is no such certification programme — and we describe our controls plainly rather than asserting compliance.",
    owner: "/security",
    stage: "vendor",
  },
  {
    q: "How quickly can we start?",
    a: "Once we have your documents and EHR access, onboarding typically begins within 48–72 hours. That covers the business associate agreement, secure role-based access, payer and fee-schedule mapping, and a test batch of claims followed through to remittance before full volume moves across.",
    owner: "/faq",
    stage: "vendor",
  },

  /* ------------------------------------------------ implementation */
  {
    q: "How do we switch billing companies without losing revenue?",
    a: "Decide first who owns the aged A/R — your outgoing biller, your in-house team, or us as a separate cleanup project — because that is where transitions leak. Then sign the BAA, map payers and fee schedules, test a small batch end to end, move the daily queues, and reconcile the first full month against a baseline you captured beforehand.",
    owner: "/switching-to-trupaid",
    stage: "implementation",
  },
  {
    q: "What records do you need to get started?",
    a: "A current A/R ageing report, the last 90 days of claim and denial reports, your payer list with fee schedules, the EHR or practice-management system name, the clearinghouse and submitter ID, your patient financial policy, and credentialing or enrolment dates for any new providers. None of it is required for the first conversation.",
    owner: "/request-billing-review",
    stage: "implementation",
  },
  {
    q: "What happens to our data if we leave?",
    a: "Your data is yours. We support an orderly transition, export claim and remittance records at no additional charge, and destroy remaining copies according to the retention terms of the business associate agreement.",
    owner: "/security",
    stage: "implementation",
  },

  /* ------------------------------------------------ operations */
  {
    q: "What reporting do we receive each month?",
    a: "Clean claim rate, days in A/R by ageing bucket, denial trends by reason code, payments posted, underpayment variances and provider-level detail, reviewed with you on a call. We do not publish performance statistics for a review we have not completed — the baseline is built from your own reports.",
    owner: "/faq",
    stage: "operations",
    service: "/services/financial-reporting",
  },
  {
    q: "How are denials handled month to month?",
    a: "Every denial is triaged within 48 hours into a reason category and assigned a named owner. The right route is chosen — corrected claim, appeal, or a documented write-off recommendation for your approval — and appeals are targeted inside seven business days unless the payer window is shorter. The preventable categories are reviewed with you monthly.",
    owner: "/faq",
    stage: "operations",
    service: "/services/denial-management-appeals",
  },
  {
    q: "Will patients be told they are speaking with an outside team?",
    a: "We identify ourselves according to your practice's preference and always represent your policies. Scripts, disclosures and the escalation path are agreed during onboarding, and we do not initiate collections activity without written instruction.",
    owner: "/services/patient-helpdesk",
    stage: "operations",
  },
  {
    q: "Do you guarantee a revenue increase?",
    a: "No. Results depend on specialty, payer mix, documentation quality, contract terms and historical A/R, so anyone promising a number before seeing your data is guessing. What we will do is establish a baseline from your own reports and measure improvement against it transparently.",
    owner: "/why-trupaid",
    stage: "vendor",
  },
];

/** All entries owned by one page (used to render + mark up the visible FAQ). */
export function faqsFor(path: string): FaqEntry[] {
  return faqInventory.filter((item) => item.owner === path);
}

/** Groups the inventory for the FAQ hub page. */
export function groupedInventory(): { stage: (typeof faqStages)[number]; items: FaqEntry[] }[] {
  return faqStages
    .map((stage) => ({ stage, items: faqInventory.filter((item) => item.owner === "/faq" && item.stage === stage.id) }))
    .filter((group) => group.items.length > 0);
}

/** The highest-traffic questions shown on the FAQ hub itself. */
export const hubQuestions = faqInventory.filter((item) => item.owner === "/faq");
