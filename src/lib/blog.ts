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
      "Denials are not random. They cluster around a handful of preventable causes. Here is the seven-step process we use to push first-pass clean claim rates above 98%.",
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
        text: "Most practices treat denials as an A/R problem. By the time a denial lands, the damage is done: the claim is already 30–45 days old, your team has to rework it, and the appeal window is ticking. The practices that consistently collect over 97% of what they earn treat denials as a front-end design problem.",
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
        text: "Grouping denials this way tells you which team owns the fix: front desk, coder, authorization coordinator or payer escalation. A single category will usually account for 40–60% of denied dollars.",
      },
      { type: "h2", text: "4. Give every denial a deadline and an owner" },
      {
        type: "p",
        text: "Denials should be triaged within 48 hours and appealed within seven business days unless the payer window is shorter. Assign a named owner per work queue and document reference numbers, call outcomes and next follow-up dates.",
      },
      { type: "h2", text: "5. Close the loop with coders and clinicians" },
      {
        type: "quote",
        text: "The denial report is only valuable if it changes documentation behavior next week, not if it gets filed at month-end.",
      },
      {
        type: "p",
        text: "Bring two or three real charts to a short monthly session with clinicians. Show the exact documentation gap and the resulting denial. This is the fastest, lowest-friction form of revenue improvement we see.",
      },
      { type: "h2", text: "6. Measure days in A/R by bucket, weekly" },
      {
        type: "p",
        text: "Clean claim rate alone hides problems. Watch 0–30, 31–60, 61–90 and 90+ aging weekly, and compare each bucket's movement to the prior month. If the 61–90 bucket is growing, follow-up capacity is the constraint, not coding quality.",
      },
      { type: "h2", text: "7. Audit the recovery, not just the report" },
      {
        type: "p",
        text: "Track recovered dollars against denied dollars by payer. That ratio tells you whether appeals are actually being worked or merely logged. A healthy program recovers 55–75% of initially denied, appealable dollars.",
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
      { type: "h2", text: "Typical ranges we see" },
      {
        type: "list",
        items: [
          "Primary care and pediatrics: 22–32 days (high volume, mostly clean claims)",
          "Behavioral health: 25–40 days (authorization and patient-balance friction)",
          "Cardiology and orthopedics: 26–40 days (high-dollar claims and appeals)",
          "Pain management and PT: 28–45 days (bundling, visit limits, patient pay)",
        ],
      },
      {
        type: "p",
        text: "If you are above your specialty band by more than 10 days, the cause is almost always one of three things: follow-up capacity, unworked denials, or claims stuck in a scrubbing/eligibility loop.",
      },
      { type: "h2", text: "Read the aging distribution, not the average" },
      {
        type: "p",
        text: "Pull the dollar distribution across 0–30, 31–60, 61–90, 91–120 and 120+. In a healthy book, 50–60% of A/R sits under 60 days and less than 15% is over 120 days. A double-digit percentage beyond 120 days usually means write-offs are being delayed rather than avoided.",
      },
      { type: "h2", text: "Three levers that move the number fastest" },
      {
        type: "list",
        items: [
          "Denial triage within 48 hours with a named owner per payer",
          "Weekly payer-specific call campaigns on 60–120 day claims",
          "Patient balance statements within 7 days of remittance, with a payment plan offered",
        ],
      },
      {
        type: "p",
        text: "We have taken practices from 48 to 21 net days in two quarters without changing their EHR or adding headcount. The mechanics are mundane: queues, ownership, deadlines and reporting that leadership actually reads.",
      },
    ],
  },
  {
    slug: "credentialing-timeline-guide",
    title: "Credentialing timelines: how to avoid the revenue gap on a new hire",
    excerpt:
      "A provider who cannot bill is an expensive provider. Build a 120-day credentialing runway with payer-specific milestones and tracked expirables.",
    category: "Credentialing",
    author: "TruPaid Credentialing Team",
    authorRole: "Provider enrollment",
    date: "2026-01-22",
    readTime: "5 min read",
    image:"/images/front-desk.jpg",
    content: [
      {
        type: "p",
        text: "Onboarding a provider is a scheduling win and a cash-flow risk. Commercial payer enrollment commonly takes 60–90 days; Medicare and several state Medicaid programs can take longer. If the paperwork starts on the first day of employment, the practice is usually funding two to three months of uncompensated care.",
      },
      { type: "h2", text: "A practical 120-day runway" },
      {
        type: "list",
        items: [
          "T-120 days: collect licence, DEA, malpractice, board certifications, CV and work history; create or update the CAQH profile",
          "T-100 days: submit commercial applications to the priority payers identified from your patient mix",
          "T-90 days: submit Medicare PECOS and required state Medicaid applications",
          "T-60 days: follow up every 10 business days; confirm each application is actually in review, not queued",
          "T-30 days: verify fee schedules and provider records load correctly; request provisional billing where available",
          "T-0: first claims go out; monitor for 'provider not recognized' and 'not participating' rejections daily for two weeks",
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
    title: "Patient billing is now a revenue strategy, not a back-office chore",
    excerpt:
      "Higher deductibles mean patients are a real payer class. Clear statements, easy payment options and trained helpdesk support lift collections without harming loyalty.",
    category: "Patient Experience",
    author: "TruPaid Helpdesk Team",
    authorRole: "Patient financial support",
    date: "2026-01-09",
    readTime: "5 min read",
    image:"/images/trupaid-analytics.jpg",
    content: [
      {
        type: "p",
        text: "For many practices, patient responsibility now represents 20–35% of collectible revenue. That shift means the statement design, the call experience and the payment options are revenue decisions — not administrative ones.",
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
        text: "A statement that answers those four questions reduces call volume and speeds payment. A statement that does not generates avoidance, complaints and, eventually, bad debt. A practical quality check is to review a small sample of calls and statements together: note the question raised, whether the answer was easy to find, whether insurance processing was complete, and what follow-up was promised. Use the pattern to improve wording and staff routing rather than sharing account details in an unsecured channel.",
      },
      { type: "h2", text: "Offer a plan before patients ask" },
      {
        type: "p",
        text: "Practices that proactively offer a simple, no-interest installment plan inside their financial policy collect more, with fewer collections escalations. The important part is consistency: a written policy, applied evenly, documented on every account.",
      },
      { type: "h2", text: "Protect the clinical relationship" },
      {
        type: "p",
        text: "Patients do not separate medical care from billing friction. A trained, empathetic helpdesk is one of the cheapest retention tools available — and it frees front-desk staff to focus on the patients in front of them.",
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
        text: "EHR migrations are usually planned clinically and commercially, but rarely from a revenue-cycle perspective. The result: charge lag doubles, clearinghouse edits change, and 30–60 days of claims need rework.",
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
