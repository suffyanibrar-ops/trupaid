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
          "Days in A/R by ageing bucket, clean-claim rate, denial rate by reason family, and net collections against expected reimbursement. If you measure nothing else, measure those four — and make sure the numbers come from your own system.",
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
          "In most practices one or two of those families account for the majority of denied dollars — and each has a different owner.",
        ],
      },
      {
        h: "Prevention beats appeal",
        p: [
          "Eligibility problems are prevented at scheduling. Medical-necessity denials are prevented at documentation review. Authorisation denials are prevented at the point of booking. Appeals recover money, but they also add 30 to 60 days to the cycle.",
        ],
      },
      {
        h: "Close the loop",
        p: [
          "A denial report is only valuable if it changes documentation behaviour next week. Reviewing two or three real charts monthly with clinicians is the cheapest revenue improvement available to a practice.",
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
          "A practice can report an acceptable average while carrying a large block of unworked 120-day claims, because recent high-dollar charges dilute the average. Always look at the ageing distribution alongside the headline number.",
        ],
      },
      {
        h: "The three fastest levers",
        p: [
          "Triage denials within 48 hours with a named owner per payer; run a weekly follow-up campaign on 60–120 day claims; and issue patient statements within a week of remittance with a payment plan offered.",
        ],
      },
    ],
  },
  {
    slug: "credentialing-basics",
    title: "Credentialing and payer enrollment: a practical primer",
    summary:
      "What credentialing involves, how long payer enrollment really takes, and how to build a runway so a new provider can bill from their first week.",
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
        h: "Build a 90–120 day runway",
        p: [
          "Collect documents before the start date, submit commercial applications first for your highest-volume payers, then Medicare and state Medicaid. Follow up on a schedule — an application that is not being followed up is often not in review at all.",
        ],
      },
      {
        h: "Test before you assume",
        p: [
          "A provider can be approved and still denied because the group affiliation did not load. Submit a small batch of claims and check for 'provider not recognised' or 'not participating' rejections daily for the first two weeks.",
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
          "Ask what happens to your data, your open A/R and your payer enrolments if the relationship ends. A partner who cannot answer that question in writing is telling you something.",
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
          "Patients with high deductibles need to know their responsibility before the visit, not after. Clear estimates reduce complaints, speed payment and protect the clinical relationship.",
        ],
      },
    ],
  },
];

export const guideSlugs = guides.map((guide) => guide.slug);
