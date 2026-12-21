import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "HIPAA Privacy Information",
  description:
    "How TruPaid Billing handles protected health information as a HIPAA business associate: BAAs, minimum necessary access, safeguards, breach notification and patient rights.",
  path: "/hipaa-privacy",
});

const sections: LegalSection[] = [
  {
    heading: "Our role under HIPAA",
    body: [
      `${company.legalName} provides medical billing, coding, credentialing and patient billing support to healthcare providers. When we perform those services for a covered entity, we generally act as a business associate under the Health Insurance Portability and Accountability Act (HIPAA).`,
      "Where we act as a business associate, the healthcare provider remains responsible for its own Notice of Privacy Practices and for responding to patient requests about their records. We support the provider in doing so.",
    ],
  },
  {
    heading: "Business associate agreements",
    body: [
      "We execute a written business associate agreement (BAA) before any protected health information is received or accessed. Our BAA covers permitted uses and disclosures, safeguards, subcontractor obligations, breach notification, and the return or destruction of information at termination of the relationship.",
      "Any subcontractor that handles protected health information on our behalf is bound by written terms at least as protective as our BAA with you.",
    ],
  },
  {
    heading: "How we use and disclose PHI",
    body: ["We use and disclose protected health information only as permitted by the BAA and applicable law, principally to:"],
    list: [
      "Prepare, submit and follow up claims on the provider's behalf.",
      "Post payments, adjustments and denials, and pursue appeals.",
      "Review coding and documentation for accuracy and completeness.",
      "Answer patient billing questions through the patient helpdesk.",
      "Perform internal quality, compliance and fraud-prevention reviews.",
      "Meet legal, regulatory and accreditation obligations.",
    ],
  },
  {
    heading: "Minimum necessary and access control",
    body: [
      "Access is role-based and limited to the workforce members assigned to the engagement. We do not use shared credentials, and access is provisioned and revoked through a documented checklist.",
      "We do not access clinical information beyond what is required to bill, code or answer a billing question.",
    ],
  },
  {
    heading: "Safeguards we apply",
    body: [
      "Administrative, technical and physical safeguards are applied to protect PHI. These include:",
    ],
    list: [
      "Encryption of data in transit and at rest on managed devices.",
      "Multi-factor authentication where systems support it.",
      "Full-disk encryption and managed device policies for remote work.",
      "Documented workforce training on HIPAA and fraud prevention, completed annually.",
      "Background and exclusion-list screening of workforce members at hire and on a recurring basis.",
      "Review of vendors who handle PHI on our behalf.",
    ],
  },
  {
    heading: "Breach notification",
    body: [
      "If we discover a breach of unsecured protected health information, we notify the affected covered entity without unreasonable delay and within the timeframe required by our BAA and applicable law, with the information the provider needs to meet its own notification obligations.",
      "We maintain a written incident response plan defining roles, escalation, containment and documentation.",
    ],
  },
  {
    heading: "Patient rights and requests",
    body: [
      "Requests for access to medical records, amendments or an accounting of disclosures must be directed to the healthcare provider, who owns the record. If a provider asks us to assist with a billing-related request, we will do so promptly.",
      "Our patient helpdesk verifies identity before discussing any balance and can explain charges, insurance payments and payment options.",
    ],
  },
  {
    heading: "What you should not send us through this website",
    body: [
      "Do not send protected health information through the contact, consultation or billing review forms on this website. Those forms are for business contact details only and are not designed for patient information.",
      "Once an engagement begins, data is exchanged through the secure channels agreed in the BAA.",
    ],
  },
  {
    heading: "Retention and disposal",
    body: [
      "We retain information for as long as required to perform services and to meet legal, contractual and payer recordkeeping requirements. When retention is no longer required, information is securely destroyed.",
    ],
  },
  {
    heading: "Questions",
    body: [
      `For privacy or HIPAA questions, contact ${company.email} or ${company.phone}. Mailing address: ${company.legalName}, ${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.zip}.`,
      "See also our Privacy Policy and our Security & Compliance page for detail on our controls.",
    ],
  },
];

export default function HipaaPrivacyPage() {
  return (
    <LegalPage
      eyebrow="HIPAA privacy information"
      title="How we handle protected health information."
      description="TruPaid acts as a HIPAA business associate for its provider clients. Here is what that means in practice — agreements, permitted uses, safeguards and notification duties."
      updated="February 2026"
      sections={sections}
      path="/hipaa-privacy"
    />
  );
}
