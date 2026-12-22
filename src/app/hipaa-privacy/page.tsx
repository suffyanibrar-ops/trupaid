import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "HIPAA Privacy Information",
  description:
    "TruPaid Billing says it will sign a business associate agreement before receiving PHI. Review how to confirm permitted uses, access, safeguards, subcontractors, incident notice and data-return terms.",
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
      "TruPaid says it will sign a written business associate agreement (BAA) before receiving protected health information. Review the specific agreement for permitted uses and disclosures, safeguards, subcontractor obligations, incident notification, and return or destruction terms.",
      "Ask whether subcontractors will handle PHI, which parties may access information and how those parties are covered in the BAA. Confirm the answer in writing before access is granted.",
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
      "Before access is granted, agree which people need access, their permission levels, authentication requirements and the process for changing or revoking access.",
      "Confirm what clinical information is required for the agreed billing scope and how access will be limited to that purpose.",
    ],
  },
  {
    heading: "Safeguards to confirm before access",
    body: [
      "Do not rely on a general security statement. Request specific answers and available evidence for the systems and people included in your proposed scope:",
    ],
    list: [
      "Encryption in transit and at rest, storage location and backup handling.",
      "Authentication, permission levels and access logging.",
      "Workforce privacy and security training, including frequency and evidence.",
      "Staffing locations and any subcontractors with potential PHI access.",
      "Incident reporting contacts, responsibilities and applicable timelines.",
      "Data return, retention and destruction at termination.",
    ],
  },
  {
    heading: "Breach notification",
    body: [
      "The executed BAA and applicable law govern breach notification duties. Before PHI access, confirm notification contacts, required timing, information to be supplied and each party's responsibilities in the agreement.",
      "Ask which incident-response procedures and evidence apply to the systems and staff in your proposed engagement.",
    ],
  },
  {
    heading: "Patient rights and requests",
    body: [
      "Requests for access to medical records, amendments or an accounting of disclosures should be directed to the healthcare provider, which maintains the medical record and its Notice of Privacy Practices. A provider's BAA and workflow define any assistance from a billing partner.",
      "For a billing question, contact the provider listed on the statement. Patient account lookup and online payment are not available through this website.",
    ],
  },
  {
    heading: "What you should not send us through this website",
    body: [
      "Do not send protected health information through the contact, consultation or billing review forms on this website. Those forms are for business contact details only and are not designed for patient information.",
      "If an engagement begins, use only the data-transfer method agreed in the BAA and operating procedures. Do not send PHI through this public website."
    ],
  },
  {
    heading: "Retention and disposal",
    body: [
      "Retention, return and destruction duties depend on applicable law, payer requirements and the executed agreement. Confirm the retention period, export format, transition assistance and any fees in writing before access is granted.",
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
      visual={{ src: "/images/doctor-tablet.jpg", alt: "Clinician reviewing information on a tablet", eyebrow: "Privacy and safeguards", title: "A careful conversation comes before access.", description: "Review the written scope, safeguards, permissions and secure transfer process before any protected information is shared." }}
    />
  );
}
