import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Check } from "lucide-react";
import { RoiCalculator } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Denied-Charge Scenario Tool",
  description:
    "Annualize a monthly denied-charge amount using your own summary-level figures. This scenario tool does not estimate recoverability, promise results, or require patient information.",
  path: "/roi-calculator",
});

const assumptions = [
  {
    title: "One calculation, no recovery multiplier",
    body: "The displayed annual figure is the monthly denied-charge amount you enter multiplied by 12. It is not a recovery estimate, savings claim or forecast.",
  },
  {
    title: "Use a consistent source definition",
    body: "Payers, EHRs and organizations can define and report denials differently. Use a monthly amount from one consistent source and period when comparing over time.",
  },
  {
    title: "Other figures are context only",
    body: "Monthly collections and days in A/R are displayed as the values you enter; the tool does not convert them into cash, time savings or an expected improvement.",
  },
];

export default function RoiCalculatorPage() {
  return (
    <>
      <PageHero
        eyebrow="Scenario tool"
        title={
          <>
            Put your denied-charge figure <span className="text-evergreen">in context.</span>
          </>
        }
        description="Use your own monthly denied-charge amount to see a simple annualized scenario. No contact details are needed to use the tool, and it does not estimate what may be recovered."
        breadcrumbs={[{ label: "Revenue leak calculator", href: "/roi-calculator" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Get a full assessment <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/case-studies">How reporting is measured</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <Calculator className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                What you need
              </p>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] text-muted">
              {[
                "Monthly denied-charge amount for the arithmetic",
                "Monthly collections for context only",
                "Days in A/R for context only",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
              The calculation runs in your browser. An optional discussion request submits the summary-level
              values and your email to the website&apos;s request system; no emailed calculator report is provided.
            </p>
          </div>
        }
      />

      <section className="section-air pt-0">
        <div className="shell">
          <RoiCalculator />
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="How the calculation works"
            title="Simple arithmetic, with no recovery assumptions."
            description="The annualized total is monthly denied charges multiplied by twelve. The other values you enter are shown as context only; they do not affect the calculation."
          />
          <div className="space-y-3">
            {assumptions.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="rounded-2xl border border-line bg-paper p-5">
                  <p className="text-[0.94rem] font-semibold text-heading">{item.title}</p>
                  <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{item.body}</p>
                </div>
              </Reveal>
            ))}
            <p className="px-1 text-[0.74rem] leading-relaxed text-faint">
              This tool annualizes one value entered by you; it does not model recoverability, savings or a result. Any separate review requires an agreed scope and secure data-transfer process.
            </p>
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Read this before you trust the number"
            title="An estimate is a conversation starter, not a promise."
            description="The calculator cannot determine payer rules, claim recoverability, documentation, or historical A/R performance. Use the annualized figure as a prompt for a conversation—not a forecast of what you will get."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              {
                title: "Discuss a review scope",
                text: "Ask what source data, date range and deliverable would be appropriate for your situation before sharing information.",
                href: "/request-billing-review",
              },
              {
                title: "See how we report",
                text: "The monthly metrics we use to measure improvement, stated in advance.",
                href: "/case-studies",
              },
              {
                title: "Check our pricing structure",
                text: "How engagements are scoped and priced — no rates published until a proposal.",
                href: "/pricing",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
              >
                <p className="text-[0.94rem] font-semibold text-heading group-hover:text-evergreen">{item.title}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">{item.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-analytics.jpg"
              alt="Desk with laptop and printed financial performance reports"
              eyebrow="Before sharing data"
              icon="Calculator"
              title="Agree on purpose, scope and secure transfer first"
              caption="Start with a non-identifying conversation. Confirm which records are needed, how they will be transferred and the applicable privacy steps before any patient information is shared."
              chips={["No patient data in this tool", "Scope confirmed first", "Secure transfer agreed"]}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Want to discuss your revenue-cycle figures?"
        description="Request a conversation about your priorities. Any review scope, requested data, security steps and deliverables should be agreed before information is shared."
      />
    </>
  );
}
