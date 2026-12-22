import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How TruPaid Billing collects, uses and protects information, including HIPAA obligations and patient data handling.",
  path: "/privacy-policy",
});

const sections: LegalSection[] = [
  {
    heading: "Who we are",
    body: [
      `TruPaid Billing LLC ("TruPaid", "we", "us") provides medical billing and revenue cycle management services to healthcare providers in the United States. Our principal office is ${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.zip}.`,
      "This Privacy Policy explains how we handle information collected through this website and in the course of delivering services. It does not replace the Notice of Privacy Practices issued by your healthcare provider.",
    ],
  },
  {
    heading: "Information we collect",
    body: ["We collect information you choose to provide and limited technical information generated when you use this website."],
    list: [
      "Contact details submitted through forms, such as name, email, phone number, practice name and message content.",
      "Professional information you share about your practice, specialty, claim volume or revenue cycle needs.",
      "Patient statement identifiers (statement number, last name, date of birth) submitted in the patient helpdesk for verification purposes.",
      "Technical data such as browser type, device type, referring page and approximate region.",
      "Communications, including email and call notes related to a request or engagement.",
    ],
  },
  {
    heading: "How we use information",
    body: ["We use the information we collect for legitimate business purposes, including:"],
    list: [
      "Responding to inquiries and providing requested assessments or proposals.",
      "Delivering billing, coding, credentialing and patient support services under a written agreement.",
      "Verifying patient identity before disclosing statement information.",
      "Improving our website, service quality and internal training.",
      "Meeting legal, regulatory and compliance obligations, including HIPAA requirements.",
      "Sending newsletters or service updates where you have opted in. You may unsubscribe at any time.",
    ],
  },
  {
    heading: "Protected health information (PHI)",
    body: [
      "When we provide billing services to a healthcare provider, we generally act as a business associate under HIPAA. Before receiving PHI, we execute a HIPAA business associate agreement (BAA) with the provider that governs permitted uses and disclosures, safeguards and breach notification obligations.",
      "We do not ask for PHI through the website contact forms. Please do not submit patient information, Social Security numbers, full payment card numbers or clinical records through general website forms. Before any PHI is shared for an engagement, TruPaid says it will sign a BAA; confirm the transfer method, access permissions and safeguards in writing first.",
      "As a business associate, we use PHI only as permitted by the BAA and applicable law — principally to perform billing and related services, conduct quality and compliance reviews, and meet legal obligations.",
    ],
  },
  {
    heading: "How we share information",
    body: [
      "We do not sell personal information. We may share information with service providers that support our operations, such as hosting, communications, clearinghouse and payment processing partners, under contractual confidentiality obligations.",
      "We may disclose information where required by law, subpoena, court order, or to protect our rights and the safety of others. If our business is involved in a merger, acquisition or sale of assets, information may be transferred subject to appropriate safeguards.",
    ],
  },
  {
    heading: "Data security",
    body: [
      "We do not publish a certification claim. For an engagement involving PHI, review the executed BAA and request details of the specific safeguards, systems, access controls, vendors and workforce practices that apply before sharing information.",
      "No method of transmission or storage is perfectly secure. Do not send PHI through this website. If you believe information you shared with us has been compromised, contact us using the details below.",
    ],
  },
  {
    heading: "Data retention",
    body: [
      "Retention periods depend on the information type, applicable law, payer requirements and the written agreement. Before sharing PHI, confirm the applicable retention period, return or export format, destruction process and any associated fees in the BAA or service agreement.",
    ],
  },
  {
    heading: "Your choices and rights",
    body: [
      "Depending on your location, you may have rights to access, correct, delete or restrict use of certain personal information. These rights may be limited where we process information as a business associate or where retention is legally required.",
      "To make a request, email " + company.email + " with enough detail for us to verify your identity. We will respond within the timeframe required by applicable law. Provider clients should continue to route patient privacy requests through their own Notice of Privacy Practices.",
    ],
  },
  {
    heading: "Cookies and analytics",
    body: [
      "This website uses limited cookies and similar technologies needed for core functionality, such as remembering a session in the administrative console. If analytics are enabled, they are used in aggregate to understand site performance. You can control cookies through your browser settings; blocking certain cookies may affect functionality.",
    ],
  },
  {
    heading: "Children's privacy",
    body: [
      "This website is intended for healthcare providers and adult patients. We do not knowingly collect personal information from children through the website. Patient billing information is processed only as part of the services described above and under the provider's authority.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We may update this Privacy Policy periodically. The updated date at the top of this page reflects the most recent revision. Material changes will be communicated as appropriate for the relationship we have with you.",
    ],
  },
  {
    heading: "Contact us",
    body: [
      `Questions or concerns about privacy can be sent to ${company.email} or by phone at ${company.phone}. Our mailing address is ${company.legalName}, ${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.zip}.`,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Privacy policy"
      title="Privacy, handled with the same care as your claims."
      description="How TruPaid Billing collects, uses, shares and protects information — including our HIPAA obligations as a business associate."
      updated="February 2026"
      sections={sections}
      path="/privacy-policy"
      visual={{ src: "/images/workspace.jpg", alt: "Organized desk with documents and a laptop", eyebrow: "Information handling", title: "Trust starts with knowing what is shared.", description: "This policy explains how information is handled and where to find the right contact for privacy questions." }}
    />
  );
}
