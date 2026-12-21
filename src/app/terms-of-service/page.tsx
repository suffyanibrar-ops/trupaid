import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "Terms governing use of the TruPaid Billing website, service scope, billing arrangements, confidentiality and limitations.",
  path: "/terms-of-service",
});

const sections: LegalSection[] = [
  {
    heading: "Agreement to terms",
    body: [
      `These Terms of Service govern your use of the website operated by ${company.legalName}. By accessing or using this website, you agree to these terms. If you do not agree, please do not use the site.`,
      "Services provided to healthcare provider clients are governed by a separate written services agreement and, where applicable, a HIPAA business associate agreement. If there is a conflict between these website terms and an executed services agreement, the executed agreement controls.",
    ],
  },
  {
    heading: "About our services",
    body: [
      "TruPaid provides medical billing, coding, credentialing, payment posting, accounts receivable follow-up, financial reporting and patient billing support to healthcare providers.",
      "Information on this website, including performance figures, benchmarks and pricing indicators, is provided for general informational purposes. It does not constitute a guarantee of results, a quote, or professional advice for a specific practice. Individual outcomes depend on specialty, payer mix, documentation quality, historical A/R and other factors.",
    ],
  },
  {
    heading: "No medical advice",
    body: [
      "Nothing on this website is medical advice or a substitute for professional clinical judgment. Clinical questions, appointment requests and medical record requests must be directed to your healthcare provider. TruPaid does not provide clinical care.",
    ],
  },
  {
    heading: "Website use and restrictions",
    body: ["You agree to use this website lawfully and not to:"],
    list: [
      "Submit false, misleading or unauthorized information, including another person's identifiers.",
      "Attempt to access non-public areas, other users' data or our administrative systems without authorization.",
      "Introduce malware, scrape content at scale, or interfere with the site's operation.",
      "Use the site to transmit PHI through general contact forms, where secure channels have not been established.",
      "Reproduce, distribute or create derivative works from site content without permission, except for internal evaluation of our services.",
    ],
  },
  {
    heading: "Patient helpdesk",
    body: [
      "The patient helpdesk allows patients of partnered practices to verify a statement and view limited billing details. Verification requires a statement number, the last name on the account and date of birth. Access to statement information is limited to the individual authorized to handle the account.",
      "The payment feature available on this website may operate in a demonstration mode in which no card data is collected and no real charge is made. Actual payments are processed through approved, PCI-compliant methods described by our team.",
    ],
  },
  {
    heading: "Fees and engagement terms",
    body: [
      "Fees published on the pricing page are indicative and for planning purposes only. Final fees, scope, reporting cadence and service level commitments are set out in a written proposal and services agreement. Percentage-of-collections arrangements are calculated on collected revenue as defined in the agreement.",
      "Unless otherwise stated in a signed agreement, standard billing engagements are month-to-month with a 30-day notice period, and onboarding fees are not charged. Third-party costs such as EHR, clearinghouse or postage fees remain the client's responsibility unless expressly included.",
    ],
  },
  {
    heading: "Confidentiality and data",
    body: [
      "Client data, including patient and claims information, remains the property of the client. We access data only as needed to perform services, maintain it confidentially and require workforce members and vendors to follow the same standard.",
      "Where PHI is involved, the executed business associate agreement defines permitted uses, safeguards, subcontractor obligations, breach notification and data return or destruction on termination.",
    ],
  },
  {
    heading: "Intellectual property",
    body: [
      "Website content, including text, design, graphics, logos and downloadable resources, is owned by or licensed to TruPaid and protected by applicable intellectual property laws. Client-facing deliverables prepared for a specific engagement are governed by the services agreement.",
    ],
  },
  {
    heading: "Third-party links",
    body: [
      "The site may link to third-party websites or tools. We do not control and are not responsible for their content, security or privacy practices. Access them at your own discretion.",
    ],
  },
  {
    heading: "Disclaimers",
    body: [
      "This website is provided on an \"as is\" and \"as available\" basis. To the extent permitted by law, we disclaim warranties of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement. We do not warrant that the site will be uninterrupted, error-free or free of harmful components.",
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "To the maximum extent permitted by law, TruPaid and its officers, employees and agents will not be liable for indirect, incidental, special, consequential or punitive damages, or for lost profits or revenue, arising from your use of this website. Aggregate liability relating to the website will not exceed one hundred US dollars (US $100).",
      "Nothing in these terms limits liability that cannot be limited under applicable law, or modifies obligations set out in a signed services or business associate agreement.",
    ],
  },
  {
    heading: "Governing law",
    body: [
      `These website terms are governed by the laws of the State of Connecticut, without regard to conflict-of-law principles. Any dispute relating to the website will be brought in the state or federal courts located in Connecticut, and you consent to their jurisdiction.`,
    ],
  },
  {
    heading: "Changes and contact",
    body: [
      "We may update these terms from time to time. Continued use of the website after changes are posted constitutes acceptance of the revised terms.",
      `Questions about these terms can be sent to ${company.email} or raised by phone at ${company.phone}. Mailing address: ${company.legalName}, ${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.zip}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms of service"
      title="Clear terms, for a clear working relationship."
      description="The rules that apply to this website, our service descriptions, pricing indicators and patient statement tools."
      updated="February 2026"
      sections={sections}
      path="/terms-of-service"
    />
  );
}
