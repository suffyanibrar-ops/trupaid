import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal";
import { company } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Accessibility Statement",
  description:
    "TruPaid Billing's commitment to website accessibility, the standard we aim for, how to report a barrier and how to request information in another format.",
  path: "/accessibility-statement",
});

const sections: LegalSection[] = [
  {
    heading: "Our commitment",
    body: [
      `${company.legalName} wants every visitor to be able to find information about our medical billing and revenue cycle services, and to contact us without difficulty — regardless of disability, assistive technology or device.`,
      "We are improving this website iteratively rather than claiming full conformance on day one. Where we find a barrier, we fix it and record what changed.",
    ],
  },
  {
    heading: "Standard we aim for",
    body: [
      "We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA where practical for a marketing and lead-generation website.",
    ],
    list: [
      "Semantic HTML landmarks and one descriptive H1 per page.",
      "Visible keyboard focus states on every interactive element, with a skip-to-content link.",
      "Form inputs with persistent visible labels, inline error messages and accessible names.",
      "Text and interface colours chosen for readable contrast against their background.",
      "Descriptive alternative text for meaningful images; decorative graphics are hidden from assistive technology.",
      "A reduced-motion path that disables non-essential animation when the visitor has requested it.",
      "Mobile navigation, menus and dialogs operable by keyboard and touch.",
    ],
  },
  {
    heading: "Known limitations",
    body: [
      "Third-party embeds are outside our direct control. This currently affects:",
    ],
    list: [
      "The Google Map on the locations and contact pages. A text address and a direct \"Open in Google Maps\" link are always provided alongside it.",
      "No consent-gated analytics platform is loaded on this site. Our analytics are first-party and cookie-free, and do not create a barrier to use.",
    ],
  },
  {
    heading: "Content not covered by this statement",
    body: [
      "Provider EHR portals, patient statements, payment pages and clearinghouse systems are operated by other organisations and are governed by their own accessibility policies. TruPaid can supply billing information in alternate formats on request.",
    ],
  },
  {
    heading: "How to request help or report a barrier",
    body: [
      `If you encounter a barrier on this website, or you need information in an accessible format (large print, plain text, or by phone), contact us and tell us the page and what happened. We will acknowledge your message and work on a fix.`,
      `Email: ${company.email}. Phone: ${company.phone}. Post: ${company.legalName}, ${company.address.line1}, ${company.address.city}, ${company.address.state} ${company.address.zip}.`,
      "If you are a patient with a question about a medical bill, please use the patient helpdesk rather than the address above.",
    ],
  },
  {
    heading: "Review and maintenance",
    body: [
      "This statement is reviewed when significant changes are made to the website, and at least annually. Accessibility checks form part of our release routine alongside functional testing and build verification.",
    ],
  },
];

export default function AccessibilityStatementPage() {
  return (
    <LegalPage
      eyebrow="Accessibility statement"
      title="Accessible by design, and honest about the gaps."
      description="What we aim for, what we have checked, what is outside our control, and how to tell us about a barrier."
      updated="February 2026"
      sections={sections}
      path="/accessibility-statement"
      visual={{ src: "/images/care-team-wide.jpg", alt: "Healthcare team sharing information around a table", eyebrow: "Designed for more ways to engage", title: "Clarity should be available to every visitor.", description: "We keep accessibility work visible and keep improving the paths people use to understand our services and contact our team." }}
    />
  );
}
