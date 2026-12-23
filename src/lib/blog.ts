export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string; cite?: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  image: string;
  featured?: boolean;
  content: Block[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "reduce-claim-denials-2026-playbook",
    title: "The 2026 denial prevention playbook for independent practices",
    excerpt:
      "Denials often point to gaps in eligibility, documentation, coding or payer workflow. This seven-step guide shows how to investigate those causes without assuming a particular recovery rate.",
    category: "Denial Management",
    author: "TruPaid Revenue Team",
    authorRole: "Billing & A/R leadership",
    date: "2026-02-18",
    readTime: "7 min read",
    image:"/images/charts.jpg",
    featured: true,
    content: [
      {
        type: "p",
        text: "Denials are often treated only as an A/R problem, even though their causes may begin earlier in eligibility, documentation, coding or authorization. Review the original claim, remittance and payer policy, then route the next action to an accountable owner. Filing and appeal deadlines vary by payer and contract, so verify each one rather than relying on a general rule.",
      },
      { type: "h2", text: "1. Start with the eligibility check you actually use" },
      {
        type: "p",
        text: "A real-time 270/271 eligibility check is table stakes, but it only helps if the result is surfaced where the clinician or scheduler can act on it. We push coverage status, copay, deductible remaining and prior-authorization requirements into the scheduling workflow, not a separate portal nobody opens.",
      },
      { type: "h2", text: "2. Scrub for payer rules, not just syntax" },
      {
        type: "p",
        text: "Clearinghouse edits catch missing fields. They do not catch a payer that requires a specific diagnosis sequence, a distinct place-of-service code, or a prior authorization on a service that was fine last quarter. Payer-specific rules should live in a maintained rulebook and be reviewed monthly.",
      },
      { type: "h2", text: "3. Track denials by reason family, not by dollar amount" },
      {
        type: "list",
        items: [
          "Registration and eligibility (CARC 27, 31, 109)",
          "Coding and medical necessity (CARC 50, 96, 151, 197)",
          "Authorization and referral (CARC 197, 288)",
          "Timely filing (CARC 29, 192)",
          "Coordination of benefits and bundling (CARC 22, 97)",
        ],
      },
      {
        type: "p",
        text: "Grouping denials by reason can help identify the team best placed to investigate: front desk, coding, authorization or payer escalation. Compare the distribution in your own data over a consistent period before prioritising a process change.",
      },
      { type: "h2", text: "4. Give every denial a deadline and an owner" },
      {
        type: "p",
        text: "Set a triage and follow-up service level that fits the practice's capacity, then verify and record the actual payer filing or appeal deadline for each claim. Assign a work-queue owner and retain reference numbers, call outcomes and the next action date.",
      },
      { type: "h2", text: "5. Close the loop with coders and clinicians" },
      {
        type: "quote",
        text: "The denial report is only valuable if it changes documentation behavior next week, not if it gets filed at month-end.",
      },
      {
        type: "p",
        text: "When permitted by the practice's privacy and access policies, review de-identified examples with the appropriate clinical leads. Describe the documentation issue and the relevant payer guidance, then agree any workflow changes with the practice.",
      },
      { type: "h2", text: "6. Measure days in A/R by bucket, weekly" },
      {
        type: "p",
        text: "Clean claim rate alone hides problems. Watch 0–30, 31–60, 61–90 and 90+ aging weekly, and compare each bucket's movement to the prior month. If the 61–90 bucket is growing, follow-up capacity is the constraint, not coding quality.",
      },
      { type: "h2", text: "7. Audit the recovery, not just the report" },
      {
        type: "p",
        text: "If the practice tracks appeal outcomes, compare the decisions and amounts with the eligible denied claims in the same cohort. Document definitions, date range and exclusions; a historical recovery ratio is not a forecast of future outcomes.",
      },
      {
        type: "p",
        text: "If you want to discuss a baseline for your practice, request a conversation first. Confirm the review scope, required records, deliverables, fees and secure-transfer method before sharing patient or claim information.",
      },
    ],
  },
  {
    slug: "days-in-ar-benchmarks",
    title: "Days in A/R: what good looks like by specialty (and how to get there)",
    excerpt:
      "A/R benchmarks are not universal. Compare your performance to the right peer group, then use the aging distribution to find where recovery capacity is actually missing.",
    category: "Financial Performance",
    author: "TruPaid Revenue Team",
    authorRole: "RCM analytics",
    date: "2026-02-04",
    readTime: "6 min read",
    image:"/images/review-finance.jpg",
    featured: true,
    content: [
      {
        type: "p",
        text: "Days in accounts receivable is the single most useful revenue cycle metric — and the single most misused. A practice can show 30 days in A/R while carrying a mountain of unworked 120+ day claims, because high recent charges dilute the average.",
      },
      { type: "h2", text: "Start with the right formula" },
      {
        type: "p",
        text: "Net days in A/R = total A/R / (total charges over the period ÷ number of days in the period), adjusted for credits. Gross days is more forgiving; net days is the number leadership should track.",
      },
      { type: "h2", text: "Why a single specialty benchmark can mislead" },
      {
        type: "p",
        text: "Days in A/R varies with payer mix, contract terms, service mix, claim timing, patient balances and how the measure is calculated. Compare the same definition and date range within your own data first; use external benchmarks only when their source, cohort and methodology are documented and comparable.",
      },
      { type: "h2", text: "Read the aging distribution, not the average" },
      {
        type: "p",
        text: "Pull the dollar distribution across consistent ageing buckets such as current, 31–60, 61–90, 91–120 and older. There is no universal healthy mix: compare the same buckets over time, investigate balances approaching filing or appeal deadlines, and document any exclusions or write-off policy.",
      },
      { type: "h2", text: "Three levers that move the number fastest" },
      {
        type: "list",
        items: [
          "Set a denial review cadence and record payer-specific filing deadlines",
          "Assign follow-up work by age, payer, status and available contact channel",
          "Release patient statements according to the practice's billing policy after adjudication and review",
        ],
      },
      {
        type: "p",
        text: "A practical review can map queue ownership, payer follow-up and reporting against the practice's own agreed baseline. Results depend on the underlying data, payer mix, staffing, policies and work included; do not assume a fixed reduction or timeline.",
      },
    ],
  },
  {
    slug: "credentialing-timeline-guide",
    title: "Credentialing timelines: how to avoid the revenue gap on a new hire",
    excerpt:
      "Plan provider enrollment around payer-specific requirements, complete records and tracked expirables; timelines vary by payer and application.",
    category: "Credentialing",
    author: "TruPaid Credentialing Team",
    authorRole: "Provider enrollment",
    date: "2026-01-22",
    readTime: "5 min read",
    image:"/images/front-desk.jpg",
    content: [
      {
        type: "p",
        text: "Provider enrollment can affect when a practice is able to submit claims under the intended payer arrangement. Processing times and prerequisites vary by payer, state, provider and completeness of the application. Confirm current requirements and likely timing directly with each payer, and avoid promising a start or billing date until enrollment status is verified.",
      },
      { type: "h2", text: "Build a payer-specific enrollment plan" },
      {
        type: "list",
        items: [
          "Confirm the provider's identifiers, licenses, malpractice documents and work history are current",
          "Verify the correct CAQH, PECOS or payer portal profile and required attestations",
          "Prioritise applications based on the practice's payer mix and planned service locations",
          "Record submission confirmations, reference numbers, missing items and the payer's stated next step",
          "Follow up using each payer's current channel and cadence; retain the response and next review date",
          "Before billing, verify the effective date, group and location associations, participation and claim routing",
        ],
      },
      { type: "h2", text: "Do not forget the invisible steps" },
      {
        type: "p",
        text: "Group-to-provider linkage, service locations, taxonomy codes, and billing TIN associations are common failure points. A provider can be approved and still denied because the group affiliation did not load. Always test with a small batch of claims before assuming enrollment is complete.",
      },
      { type: "h2", text: "Expirables are the second wave" },
      {
        type: "p",
        text: "Licenses, DEA registrations, board certifications and malpractice coverage renew on different cycles. Build a calendar with 90-day advance alerts, assign ownership and record each verification. Revalidation deadlines from Medicare and Medicaid should be tracked in the same system.",
      },
      {
        type: "quote",
        text: "The goal is not approval. The goal is clean, paying claims on day one — and no lapse 18 months later.",
      },
      { type: "h2", text: 'A tracker that survives handoffs' },
      { type: "p", text: 'Use one row per provider and payer rather than a single “credentialing in progress” note. Record the application version, submission channel, reference number, group and service-location associations, last verified status, missing items, named follow-up owner and next follow-up date. Keep copies of confirmations in the practice’s approved access-controlled repository. Before the first claim, verify the effective date and participation details directly with the payer and test a small claim batch; do not infer active status from an application receipt.' },
    ],
  },
  {
    slug: "patient-billing-experience",
    title: "Clear patient billing communication starts with the statement",
    excerpt:
      "Plain-language statements, consistent policies and a clear route to the provider billing office can make billing questions easier to resolve.",
    category: "Patient Experience",
    author: "TruPaid Helpdesk Team",
    authorRole: "Patient financial support",
    date: "2026-01-09",
    readTime: "5 min read",
    image:"/images/trupaid-analytics.jpg",
    content: [
      {
        type: "p",
        text: "Patient responsibility and billing workflows vary across practices and payer arrangements. Clear statements, accurate adjudication and a reliable route to the provider's billing office help patients understand who to contact and what to ask.",
      },
      { type: "h2", text: "What patients actually want to know" },
      {
        type: "list",
        items: [
          "What was charged, and what did my insurance pay?",
          "What exactly is left for me, and why?",
          "What are my options if I cannot pay the full balance today?",
          "How do I reach a human who can explain it?",
        ],
      },
      {
        type: "p",
        text: "A statement can be reviewed for whether the amount, payer processing, remaining balance, payment instructions and contact route are easy to identify. A quality review may compare a sample of statements with the questions patients ask, using the practice's approved privacy and access procedures. Avoid sharing account details through an unsecured channel.",
      },
      { type: "h2", text: "Offer a plan before patients ask" },
      {
        type: "p",
        text: "If the practice offers payment arrangements, describe the approved terms in its written financial policy and apply that policy consistently. Do not promise a plan, discount, online payment option or exception unless the provider has approved it.",
      },
      { type: "h2", text: "Protect the clinical relationship" },
      {
        type: "p",
        text: "Patient billing questions should have a clear contact route and should be handled using the provider's approved policies and privacy procedures. If a practice engages a billing support provider, confirm the service scope, staff responsibilities, scripts and escalation process in writing. This website's callback form does not provide patient-account access.",
      },
      { type: "h2", text: 'A clearer statement review' },
      { type: "p", text: 'Test a statement with someone who did not create it. Ask them to identify the date of service, total charge, insurance adjustment or payment, remaining balance, due date and a real contact route without coaching. If they cannot, revise the layout and plain-language explanations. Make sure staff can distinguish a pending payer balance from an amount that is actually patient responsibility, and document the explanation given. Review recurring questions and complaints in aggregate; never place sensitive clinical details in general-purpose statement text.' },
    ],
  },
  {
    slug: "ehr-transition-billing-checklist",
    title: "Switching EHRs without losing a month of revenue: a billing checklist",
    excerpt:
      "System transitions create charge lag, claim rejections and unposted cash. Use this checklist to keep collections moving during the cutover.",
    category: "Operations",
    author: "TruPaid Revenue Team",
    authorRole: "Transition management",
    date: "2025-12-15",
    readTime: "6 min read",
    image:"/images/trupaid-analytics.jpg",
    content: [
      {
        type: "p",
        text: "EHR transitions can affect charge entry, claim edits, payer connections, remittance posting and open A/R. The impact depends on the systems and migration plan; inventory current workflows and queue ownership before selecting a cutover date.",
      },
      { type: "h2", text: "Before the switch" },
      {
        type: "list",
        items: [
          "Freeze and reconcile old-system A/R: know exactly what is open, by payer and age",
          "Export claim history and remittance data in a readable format",
          "Map fee schedules, payer IDs, provider NPIs and service locations into the new system",
          "Re-test clearinghouse enrollment and payer IDs — they are rarely identical after a change",
          "Decide which system holds pre-cutover A/R and document the follow-up owner",
        ],
      },
      { type: "h2", text: "During the switch" },
      {
        type: "list",
        items: [
          "Run a small batch of claims daily for the first two weeks and review rejections the same day",
          "Keep a shadow log of patient payments taken at the front desk until posting is confirmed",
          "Watch charge lag as a leading indicator — if it exceeds 3 days, stop and fix the workflow",
        ],
      },
      { type: "h2", text: "After the switch" },
      {
        type: "p",
        text: "Reconcile the first full month end manually: charges, payments, adjustments and credits. Compare totals to the prior system. Discrepancies found in month one are fixable; the same issues found in month three are usually write-offs.",
      },
      {
        type: "quote",
        text: "The practices that transition smoothly are the ones that treat the old A/R as a separate project with its own owner and reporting.",
      },
      { type: "h2", text: 'A cutover reconciliation worksheet' },
      { type: "p", text: 'For each cutover week, compare totals by service date across the old and new system: encounters completed, charges entered, claims submitted, clearinghouse acknowledgements, payer responses, payments posted and adjustments. Keep pre-cutover receivables in a separately assigned work queue so they are not lost when access changes. Record the source report, date pulled, owner and unresolved variance for each total. Pause expansion of the conversion if acknowledgements or cash posting cannot be reconciled; resolve the mapping issue before it compounds.' },
    ],
  },
  {
    slug: "modifier-25-common-errors",
    title: "Modifier 25, explained without the jargon",
    excerpt:
      "A significant, separately identifiable E/M service is often legitimate — and often under-documented. Here is how to code it defensibly.",
    category: "Medical Coding",
    author: "TruPaid Coding Team",
    authorRole: "Certified coding (CPC)",
    date: "2025-12-02",
    readTime: "4 min read",
    image:"/images/meeting.jpg",
    content: [
      {
        type: "p",
        text: "Modifier 25 signals that an evaluation and management service was significant and separately identifiable from a procedure performed on the same day. It is legitimate, common and among the most audited modifiers in the country.",
      },
      { type: "h2", text: "The documentation test" },
      {
        type: "p",
        text: "Ask three questions. Was the problem addressed beyond what is normally included in the procedure? Is there a distinct history, exam or medical decision-making element that stands alone? Would the E/M service have been necessary even if the procedure had not occurred?",
      },
      { type: "h2", text: "Common failure patterns" },
      {
        type: "list",
        items: [
          "Documenting only the procedure and adding an E/M level without separate findings",
          "Copying the procedure note into the assessment",
          "Billing the E/M based on time when the record does not support time-based coding",
          "Using modifier 25 for a decision that led to the procedure on the same day without supporting elements",
        ],
      },
      { type: "h2", text: "What defensible looks like" },
      {
        type: "p",
        text: "A clearly separated assessment, distinct diagnoses addressed, and a plan that goes beyond the procedure itself. When those elements exist, modifier 25 protects appropriate revenue. When they do not, the claim is a repayment risk. A review checklist should identify the separate problem addressed, the note passage that supports the additional work, the procedure performed, diagnosis linkage, and the payer policy consulted. Escalate ambiguous records to a qualified coding professional before submission. Keep education focused on documentation and current authoritative guidance; do not copy a prior claim’s modifier decision onto a new encounter without reviewing its facts.",
      },
      { type: "h2", text: 'A defensible review sequence' },
      { type: "p", text: 'Before releasing a same-day E/M and procedure combination, compare the signed note with the payer’s current policy and applicable coding guidance. Identify the distinct problem evaluated, the separately documented work, and whether that work is beyond the usual service inherent in the procedure. Check diagnosis linkage and any required modifier placement, then retain the note and review rationale with the claim record. If documentation does not support separate work, do not infer it from the schedule or add text after the fact; route questions to a qualified coding reviewer.' },
    ],
  },
];

export const blogCategories = ["All", ...Array.from(new Set(blogPosts.map((p) => p.category)))];
