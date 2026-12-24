import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock, FileText, Lock, Phone, ShieldCheck } from "lucide-react";
import { LeadForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { businessFacts } from "@/lib/business-facts";
import { company, providerFaqs } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { getSpecialty } from "@/lib/specialties";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Request a Billing Review",
  description:
    "Start a conversation about your practice's medical billing, denials and A/R priorities. Agree on review scope and secure data-transfer steps before sharing patient or claim information.",
  path: "/request-billing-review",
});

const steps = [
  {
    title: "You tell us about the practice",
    detail: "Specialty, providers, payers, current billing setup and where the process hurts. Two minutes on the form below is enough to start.",
    icon: "ClipboardList",
  },
  {
    title: "Agree what a review would cover",
    detail: "Discuss which summary reports and date range could address your questions. Confirm scope, access and secure transfer before sending any patient or claim information.",
    icon: "SearchCheck",
  },
  {
    title: "Confirm possible deliverables",
    detail: "Before a review begins, agree what findings, analysis and follow-up—if any—are included in writing.",
    icon: "FileText",
  },
  {
    title: "Review the proposal before deciding",
    detail: "If you choose to continue, review the proposed services, responsibilities, fees, term and transition plan before agreeing to any work.",
    icon: "Handshake",
  },
];

const prepare = [
  "Payer mix at a high level (no member identifiers)",
  "A/R ageing totals or buckets (aggregate only)",
  "Denial categories summarized without patient or claim identifiers",
  "EHR / practice management system name",
  "Credentialing or enrollment dates for new providers",
  "A note on your biggest billing frustration",
];

export default async function RequestBillingReviewPage({ searchParams }: { searchParams: Promise<{ specialty?: string }> }) {
  const { specialty = "" } = await searchParams;
  const safeSpecialty = getSpecialty(specialty)?.name ?? "";
  return (
    <>
      <PageHero
        eyebrow="Request a billing review"
        title={
          <>
            Let&apos;s take a closer look at <span className="text-evergreen">your revenue cycle.</span>
          </>
        }
        description="A billing review is a structured look at how claims move through your practice today — where they stall, why they are denied and what is sitting in A/R. You receive the findings whether or not you work with us."
        breadcrumbs={[{ label: "Request a Billing Review", href: "/request-billing-review" }]}
        actions={
          <>
            <Button asChild size="lg">
              <a href="#request">
                Start my request <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={`tel:${company.phoneHref}`}>
                <Phone className="size-4" /> {company.phone}
              </a>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <Badge tone="mint">No obligation</Badge>
              <span className="flex items-center gap-1 text-[0.7rem] font-semibold text-faint">
                <Clock className="size-3" /> About 2 minutes
              </span>
            </div>
            <ol className="mt-4 space-y-3">
              {steps.map((step, index) => (
                <li key={step.title} className="flex items-start gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-evergreen text-[0.58rem] font-bold text-paper">
                    {index + 1}
                  </span>
                  <span className="text-[0.82rem] leading-snug text-muted">{step.title}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-sage/60 p-3 text-[0.72rem] leading-relaxed text-muted">
              <Lock className="mt-0.5 size-3 shrink-0" />
              {businessFacts.compliance.phiInForms} No EHR access is required to start, and a business
              associate agreement is signed before any patient-level data is exchanged.
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="What happens"
            title="Four steps, no pressure."
            description="This is the same intake process described on our process page. The only difference is that it starts with your form."
            action={
              <Button asChild variant="secondary">
                <Link href="/how-it-works">
                  See our process <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-10 place-items-center rounded-full bg-evergreen text-[0.72rem] font-bold text-paper">
                    0{index + 1}
                  </span>
                  <h3 className="mt-4 text-[0.94rem] font-semibold text-heading">{step.title}</h3>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{step.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="request" className="scroll-mt-24 border-y border-line mesh-soft py-20 sm:py-24">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Before you start"
              title="What to have ready."
              description="None of this is mandatory for the first conversation. If you have it, the review moves faster; if you do not, we will tell you how to pull it from your system."
            />
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {prepare.map((item, index) => (
                <Reveal key={item} delay={index * 0.04}>
                  <div className="flex h-full items-start gap-2.5 rounded-xl border border-line bg-paper p-4">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald" strokeWidth={3} />
                    <span className="text-[0.84rem] leading-snug text-muted">{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.08}>
              <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                  <FileText className="size-3.5" /> What you receive
                </p>
                <ul className="mt-3 space-y-2">
                  {[
                    "A written summary of findings in plain language",
                    "Denial categories ranked by what we would fix first",
                    "A/R segments we would work first, with the reasoning",
                    "Credentialing or enrollment gaps that could interrupt payment",
                    "The documentation and process changes we would recommend",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[0.84rem] leading-relaxed text-muted">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
                  We do not publish performance statistics for a review we have not completed. Findings relate
                  to your data, and any estimate is presented with its assumptions.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <LeadForm
              source="request-billing-review"
              intent="billing-review"
              variant="compact"
              title="Start your billing review request"
              description="Share your contact details to start the conversation. We will agree review scope and secure next steps with you before any patient or claim information is shared."
              submitLabel="Start my billing review request"
              defaultService="Medical Billing & RCM"
              defaultSpecialty={safeSpecialty}
            />
          </Reveal>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Questions"
              title="About working with us."
              description="Onboarding, specialties, systems, contracts and security — the questions practice leaders ask most."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/faq">All FAQs</Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/security">
                    <ShieldCheck className="size-3.5" /> Security &amp; compliance
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={providerFaqs.slice(0, 6)} />
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-revenue-team.jpg"
              alt="Analyst reviewing financial charts and notes beside a laptop"
              eyebrow="Before you submit"
              icon="FileText"
              title="Helpful, but not mandatory"
              caption="An A/R ageing report, claim and denial samples, your payer list and the EHR you use make the review faster."
              chips={["Start with non-identifying context", "No PHI in this form", "Review scope before sharing records"]}
              href="/how-it-works"
              hrefLabel="What happens next"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Not ready for a review yet?"
        description="That is fine. Read how we work, what we do for each specialty, or ask us a question first — whichever is more useful."
        primaryLabel="Request a Consultation"
        primaryHref="/request-consultation"
      />
    </>
  );
}
