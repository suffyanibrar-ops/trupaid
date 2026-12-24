/**
 * Medical billing guides.
 *
 * Kept in a library module (not inline in the page) so the content audit can
 * inventory and de-duplicate guide content alongside services, specialties and
 * blog articles.
 */
export type GuideSection = { h: string; p: string[] };
export type Guide = {
  slug: string;
  title: string;
  summary: string;
  read: string;
  links: { label: string; href: string }[];
  sections: GuideSection[];
};

export const guides = [
  {
    slug: "how-the-revenue-cycle-works",
    title: "How the medical revenue cycle actually works",
    summary:
      "From patient registration to final payment — the seven stages of a claim, who usually owns each one, and where practices most commonly lose money.",
    read: "6 min read",
    links: [
      { label: "Medical Billing & RCM", href: "/services/medical-billing-rcm" },
      { label: "Charge & Payment Posting", href: "/services/charge-payment-posting" },
    ],
    sections: [
      {
        h: "The seven stages",
        p: [
          "Every practice runs the same cycle: eligibility and benefits verification, patient registration and coding, charge entry, claim scrubbing and submission, payer adjudication, payment posting and reconciliation, then denial management and patient responsibility.",
          "Revenue leaks are rarely caused by one bad stage. They happen between stages, when ownership is unclear — for example when a claim is submitted but no one follows up at day 14, or when a denial is posted but never triaged.",
        ],
      },
      {
        h: "Why timing beats effort",
        p: [
          "A claim followed up on day 14 is a phone call. The same claim followed up on day 90 is often an appeal with a filing deadline. Most of the financial difference between billing teams is not how hard they work, but how early they act on an unacknowledged claim.",
        ],
      },
      {
        h: "What to measure",
        p: [
          "Days in A/R by ageing bucket, clean-claim rate, denial rate by reason family, and net collections against expected reimbursement. If you measure nothing else, measure those four — and make sure the numbers come from your own system. A useful weekly review starts with one service-date cohort: compare completed encounters with charges entered, claims accepted, remittances posted and unresolved denials. Assign each handoff to a role, record the age of the oldest unworked item, and review exceptions rather than only the overall total. Trends are meaningful only when numerator, denominator and date range stay consistent.",
        ],
      },
    ],
  },
  {
    slug: "why-claims-are-denied",
    title: "Why medical claims are denied — and how to prevent it",
    summary:
      "Denials cluster in a handful of reason families. Here is how to read CARC and RARC codes, group denials usefully, and stop the same denial recurring.",
    read: "5 min read",
    links: [
      { label: "Denial Management & Appeals", href: "/services/denial-management-appeals" },
      { label: "Medical Coding", href: "/services/medical-coding" },
    ],
    sections: [
      {
        h: "Group denials by cause, not by dollar value",
        p: [
          "Sorting a denial report by dollar amount tells you which claims hurt most. Sorting by reason family tells you what to fix. Useful groupings are: registration and eligibility, coding and medical necessity, authorisation and referral, timely filing, and coordination of benefits or bundling.",
          "The mix differs by practice, payer and service line. Use your own remittance data to identify recurring reason families, then assign an owner to investigate the related workflow."
        ],
      },
      {
        h: "Prevention beats appeal",
        p: [
          "Eligibility issues can be surfaced during scheduling, documentation questions can be routed for review, and authorization requirements can be checked before service. These steps do not guarantee payment; appeals and resubmissions remain subject to payer rules and deadlines."
        ],
      },
      {
        h: "Close the loop",
        p: [
          "A denial report is useful when it helps the practice review a workflow question. If chart review is appropriate and authorized, use the practice's approved process and share only the minimum information needed. Keep a denial log with the original reason, responsible workflow step, correction, resubmission or appeal date, and final disposition. Group repeat errors by root cause instead of treating every claim as an isolated case; review trends against the source data and applicable payer guidance."
        ],
      },
    ],
  },
  {
    slug: "days-in-a-r-explained",
    title: "Days in A/R: what the number means and how to read it",
    summary:
      "How net days in A/R is calculated, why the average can hide a problem, and how to read the ageing distribution instead.",
    read: "5 min read",
    links: [
      { label: "A/R Management", href: "/services/ar-management" },
      { label: "Financial Reporting & Analytics", href: "/services/financial-reporting" },
    ],
    sections: [
      {
        h: "The formula",
        p: [
          "Net days in A/R = total A/R divided by average daily net charges over the period. Gross days is more forgiving because it ignores credits. Leadership should track net days, and should know which variant their system reports.",
        ],
      },
      {
        h: "Why averages mislead",
        p: [
          "A practice can report an acceptable average while carrying a large block of unworked 120-day claims, because recent high-dollar charges dilute the average. Always look at the ageing distribution alongside the headline number. For example, a practice with $300,000 in receivables and $10,000 in average daily net charges calculates to 30 net days under that formula; the ratio alone does not show whether balances are concentrated in a payer or age bucket. Compare like periods, separate credit balances, inspect the oldest claims, and document which follow-up queue owns them. There is no single target that fits every specialty and payer mix.",
        ],
      },
      {
        h: "Practical levers to review",
        p: [
          "Set a denial review cadence that matches payer deadlines and team capacity; assign an owner to each follow-up queue; and release patient statements according to the practice's written policy after adjudication. Any payment arrangements must follow the provider's approved terms.",
        ],
      },
    ],
  },
  {
    slug: "credentialing-basics",
    title: "Credentialing and payer enrollment: a practical primer",
    summary:
      "What credentialing involves, why payer timelines vary, and how to track applications, missing documents and effective dates before billing.",
    read: "5 min read",
    links: [
      { label: "Credentialing & Provider Enrollment", href: "/services/credentialing-enrollment" },
      { label: "Insurance Eligibility & Prior Authorization", href: "/services/eligibility-verification" },
    ],
    sections: [
      {
        h: "What actually has to happen",
        p: [
          "Enrollment is more than a licence and an NPI. Payers verify training, work history, malpractice coverage and any sanctions or exclusions; CAQH profiles must be complete and attested; and group affiliations, service locations and billing TIN associations must load correctly.",
        ],
      },
      {
        h: "Start planning early and track each payer",
        p: [
          "Collect required documents as early as practical and confirm application requirements, processing expectations and sequencing with each target payer. Follow-up cadence and effective dates vary; record submissions and verify participation directly before billing. Before scheduling billable visits, confirm the payer's written effective date and group/location associations; enrollment is payer-specific and does not guarantee payment on every claim.",
        ],
      },
      {
        h: "Test before you assume",
        p: [
          "A provider can be approved and still denied because the group affiliation did not load. Submit a small batch of claims and check for 'provider not recognised' or 'not participating' rejections daily for the first two weeks. Keep one enrollment record per payer and provider with submission date, application/reference number, group and location links, current status, follow-up owner, next contact date and effective date confirmation. Save written payer responses in the practice’s approved secure system, not in a general email thread. Escalate incomplete applications before the planned start date and record unresolved dependencies.",
        ],
      },
    ],
  },
  {
    slug: "evaluating-a-billing-partner",
    title: "How to evaluate a medical billing partner",
    summary:
      "Questions to ask any billing company — including us — before you sign: ownership, reporting, contracts, data, transition and security.",
    read: "4 min read",
    links: [
      { label: "Why TruPaid", href: "/why-trupaid" },
      { label: "Switching to TruPaid", href: "/switching-to-trupaid" },
    ],
    sections: [
      {
        h: "Ask about ownership, not technology",
        p: [
          "Most billing companies have similar software. What differs is who works your account, how many accounts each person carries, and who is accountable when a claim stalls. Ask for a named contact and the turnaround targets they are held to.",
        ],
      },
      {
        h: "Demand real reporting, not screenshots",
        p: [
          "Ask to see a sample monthly report. If it cannot show clean-claim rate, days in A/R by bucket, denial reasons and provider-level detail from your own system, you will not be able to manage the relationship.",
        ],
      },
      {
        h: "Check the exit",
        p: [
          "Ask what happens to your data, your open A/R and your payer enrolments if the relationship ends. A partner who cannot answer that question in writing is telling you something. Use a consistent comparison sheet: list each proposed service, its accountable role, reporting sample, access controls, transition steps, contract term, fees and exit deliverables. Ask the same questions of each candidate and request written answers for exceptions. Validate references and security documents through your own review process; a polished demonstration is not a substitute for evidence about the workflow you will actually receive.",
        ],
      },
      {
        h: "Ask what they will not claim",
        p: [
          "Be wary of guarantees. Clean-claim rates and days in A/R depend on your specialty, payer mix and documentation — a prospective partner should explain their assumptions rather than promise a number.",
        ],
      },
    ],
  },
  {
    slug: "eligibility-and-prior-authorization",
    title: "Eligibility verification and prior authorization, done properly",
    summary:
      "Why front-end checks are the cheapest denials you will ever prevent, and how to organise authorisations so a missed one never reaches the claim.",
    read: "5 min read",
    links: [
      { label: "Insurance Eligibility & Prior Authorization", href: "/services/eligibility-verification" },
      { label: "Patient Billing Support", href: "/services/patient-helpdesk" },
    ],
    sections: [
      {
        h: "Eligibility is a workflow, not a portal",
        p: [
          "A real-time eligibility response only helps if someone acts on it. Pushing coverage status, copay, deductible remaining and authorisation requirements into scheduling is what turns a check into a prevented denial.",
        ],
      },
      {
        h: "Authorisations expire quietly",
        p: [
          "Track authorisations at the service level with units remaining and an expiry date, and confirm the authorisation is on file before the claim is submitted. In specialties with session limits, this is the single highest-value admin task.",
        ],
      },
      {
        h: "Do not forget the patient side",
        p: [
          "Patients with high deductibles need to know their responsibility before the visit, not after. Clear estimates reduce complaints, speed payment and protect the clinical relationship. Give staff a shared escalation path for a missing response, conflicting member details or an authorization that does not match the booked service. Record who contacted the payer, what was confirmed and when the next check is due. Review a sample of completed verifications each month to find where information fails to reach scheduling or the billing work queue. At each verification, record the coverage response date, payer and plan, service being checked, quoted benefits, referral or authorization result, reference number when available, and any unresolved question. Recheck when the service date or plan changes; eligibility is a point-in-time response, not a guarantee of payment. Route unclear coverage to a person before service and explain that final patient responsibility depends on payer adjudication.",
        ],
      },
    ],
  },
];

export const guideSlugs = guides.map((guide) => guide.slug);
