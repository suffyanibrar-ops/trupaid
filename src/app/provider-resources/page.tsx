import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Download, ListChecks } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Provider Resources — Onboarding Checklist & RCM Glossary",
  description:
    "Practical resources for healthcare providers: what to prepare before a billing transition, a billing and revenue cycle glossary, and what to ask before signing with any billing partner.",
  path: "/provider-resources",
});

const checklist = [
  {
    group: "Before you start",
    items: [
      "Current A/R ageing report by payer",
      "Last 90 days of claim and denial reports",
      "Payer list with contracted fee schedules",
      "EHR / practice management system name and version",
      "Clearinghouse name and submitter ID",
      "Patient financial policy and statement preferences",
    ],
  },
  {
    group: "Access and compliance",
    items: [
      "Signed business associate agreement (BAA)",
      "Role-based EHR/PM access for the assigned team",
      "Escalation contacts for clinical and billing questions",
      "Confirmation that shared logins are not required",
      "Written agreement on who works existing open A/R",
    ],
  },
  {
    group: "Credentialing",
    items: [
      "Provider licences, DEA and malpractice coverage",
      "CAQH profile and attestation dates",
      "Medicare PECOS and state Medicaid enrolment status",
      "Revalidation and recredentialing dates",
      "Group affiliation, service locations and taxonomy codes",
    ],
  },
  {
    group: "Ongoing operations",
    items: [
      "Monthly report recipients and review meeting date",
      "Denial escalation thresholds and approvers",
      "Write-off approval policy",
      "Patient payment plan policy",
      "Provider documentation feedback cadence",
    ],
  },
];

const glossary = [
  {
    term: "Adjustment (contractual)",
    definition:
      "The difference between the billed charge and the amount the payer contract allows. It is expected and should be applied from the fee schedule, not estimated.",
  },
  {
    term: "A/R ageing",
    definition:
      "Open claim balances grouped by how many days have passed since the service or first bill. The distribution matters more than the average.",
  },
  {
    term: "BAA (Business Associate Agreement)",
    definition:
      "A written agreement required under HIPAA between a covered entity and a vendor that handles protected health information on its behalf.",
  },
  {
    term: "CARC / RARC",
    definition:
      "Claim Adjustment Reason Codes and Remittance Advice Remark Codes — the standard codes a payer uses to explain why a claim was paid differently or denied.",
  },
  {
    term: "Clean claim",
    definition: "A claim accepted by the payer on first submission without needing correction or resubmission.",
  },
  {
    term: "Days in A/R (net)",
    definition:
      "Total accounts receivable divided by average daily net charges over the period. A measure of how long revenue sits unpaid.",
  },
  {
    term: "Denial vs rejection",
    definition:
      "A rejection is stopped before adjudication (frequently by the clearinghouse); a denial is an adjudicated refusal to pay, which may be appealable.",
  },
  {
    term: "ERA / EOB",
    definition:
      "Electronic Remittance Advice and Explanation of Benefits — the payer's record of what was paid, adjusted and denied on a claim.",
  },
  {
    term: "E/M level",
    definition:
      "The evaluation and management service level billed for an encounter, determined by the 1995/1997 or 2021 documentation guidelines as applicable.",
  },
  {
    term: "Global surgical period",
    definition:
      "The period after a procedure during which routine follow-up is included in the surgical payment. Rules differ by procedure and payer.",
  },
  {
    term: "Medical necessity",
    definition:
      "Whether a service is covered for the documented diagnosis under the payer's coverage policy. Coverage criteria and documentation requirements differ by payer and service."
  },
  {
    term: "Modifier 25",
    definition:
      "Used to show that a significant, separately identifiable evaluation and management service was provided on the same day as a procedure.",
  },
  {
    term: "Prior authorization",
    definition:
      "Payer approval obtained before a service is rendered. Authorisations are usually service- and date-specific, with limited units.",
  },
  {
    term: "Timely filing",
    definition:
      "The payer deadline for submitting an initial claim or an appeal. Missing it forfeits reimbursement in most cases.",
  },
  {
    term: "Underpayment",
    definition:
      "A payment below the contracted allowed amount. Detecting these requires comparing allowed amounts to a loaded fee schedule.",
  },
];

const questions = [
  "Who is my named contact, and how many accounts does that person carry?",
  "What turnaround targets apply to charge entry, claim submission and denial triage?",
  "Can I see a sample monthly report before I sign?",
  "How do you handle old A/R left by the previous biller?",
  "What happens to my data and enrolments if the relationship ends?",
  "Do you sign a BAA and use individual logins?",
  "Which codes and specialties do your coders hold credentials in?",
  "What do you refuse to guarantee, and why?",
];

export default function ProviderResourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Provider resources"
        title={
          <>
            What to prepare, what it means, <span className="text-evergreen">what to ask.</span>
          </>
        }
        description="Three resources we use with new practices: an onboarding checklist, a plain-language glossary of revenue cycle terms, and the questions worth asking any billing partner — including us."
        breadcrumbs={[
          { label: "Resources", href: "/resources" },
          { label: "Provider resources", href: "/provider-resources" },
        ]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/guides">Read the guides</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <ListChecks className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                Print-friendly
              </p>
            </div>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
              The checklist below is deliberately short enough to work through internally in one meeting. Nothing
              on it requires a decision before you have had a first conversation with us.
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Onboarding checklist"
            title="What a billing transition needs from your side."
            description="Use this list to discuss records, access, responsibilities and dependencies with a prospective billing partner. Share files only through a secure, approved channel after scope and access requirements are confirmed."
            action={
              <Button asChild variant="secondary">
                <Link href="/switching-to-trupaid">
                  <Download className="size-4" /> Transition process
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {checklist.map((group, index) => (
              <Reveal key={group.group} delay={(index % 2) * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-paper p-6">
                  <h3 className="font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-heading">
                    {group.group}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[0.85rem] leading-snug text-muted">
                        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded border border-line">
                          <Check className="size-2.5 text-emerald" strokeWidth={4} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Glossary"
            title="The terms a billing partner should be able to explain."
            description="If anyone on your team cannot explain these fifteen terms, that is a useful signal — regardless of which company you are talking to."
            align="center"
          />
          <dl className="mx-auto mt-9 grid max-w-5xl gap-3 sm:grid-cols-2">
            {glossary.map((item, index) => (
              <Reveal as="div" key={item.term} delay={(index % 2) * 0.03} className="h-full rounded-xl border border-line bg-paper p-4">
                <dt className="text-[0.88rem] font-semibold text-heading">{item.term}</dt>
                <dd className="mt-1 text-[0.82rem] leading-relaxed text-muted">{item.definition}</dd>
              </Reveal>
            ))}
          </dl>
          <p className="mx-auto mt-6 max-w-2xl text-center text-[0.76rem] leading-relaxed text-faint">
            Definitions are written for practice administrators. Payer-specific rules vary — always confirm
            contract and policy details with the payer or your coding lead.
          </p>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Ask any billing company"
              title="Eight questions worth asking — including us."
              description="We answer these on our process and pricing pages. If a prospective partner will not answer them in writing, treat that as your answer."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/why-trupaid">
                    How we answer them <ArrowUpRight className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/pricing">Pricing structure</Link>
                </Button>
              </div>
            </Reveal>
          </div>
          <ol className="grid gap-2.5 sm:grid-cols-2">
            {questions.map((question, index) => (
              <li key={question}>
                <Reveal delay={(index % 2) * 0.04}>
                  <div className="flex h-full items-start gap-3 rounded-xl border border-line bg-paper p-4">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-mint/70 text-[0.62rem] font-bold text-pine">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[0.85rem] leading-snug text-muted">{question}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-credentialing.jpg"
              alt="Billing team preparing a practice transition at a workstation"
              eyebrow="Preparing for a transition"
              icon="ClipboardList"
              title="Eight documents make onboarding quick"
              caption="An A/R ageing report, 90 days of claims and denials, your payer list, fee schedules and who handles old balances."
              chips={["Checklist included", "Glossary of 15 terms", "Questions to ask any biller"]}
              href="/how-it-works"
              hrefLabel="How onboarding works"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Ready to see your own numbers?"
        description="A billing review gives you a written view of your claims, denials and A/R ageing — useful whether you change partners or not."
      />
    </>
  );
}
