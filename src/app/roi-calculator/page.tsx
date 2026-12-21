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
  title: "Revenue Leak Calculator",
  description:
    "Model what preventable denials and slow A/R could be costing your practice. Enter your monthly collections, denial rate and days in A/R for an instant estimate.",
  path: "/roi-calculator",
});

const assumptions = [
  {
    title: "Recoverable share of denied dollars",
    body: "We assume 45% of denied charges are recoverable — conservative relative to the 55–75% recovery our appeal work typically returns, because not every denial is appealable.",
  },
  {
    title: "Days in A/R improvement",
    body: "This is an illustrative scenario, not a TruPaid performance promise. Your actual opportunity depends on baseline A/R, payer mix and workflow; validate assumptions with your own data.",
  },
  {
    title: "Staff time",
    body: "Hours saved are estimated from typical billing effort per $10,000 collected. It is a planning number, not a productivity promise.",
  },
];

export default function RoiCalculatorPage() {
  return (
    <>
      <PageHero
        eyebrow="Free tool"
        title={
          <>
            Find the leak. <span className="text-evergreen">Then fix it.</span>
          </>
        }
        description="Most practices underestimate what preventable denials and slow A/R cost them each year. Use three numbers you already have — no contact details needed to see the estimate."
        breadcrumbs={[{ label: "Revenue leak calculator", href: "/roi-calculator" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Get a full assessment <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/case-studies">See real results</Link>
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
                "Average monthly collections",
                "Current denial rate (rough is fine)",
                "Current days in A/R",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
              Nothing is stored until you ask for the emailed version, and the calculator works without
              submitting anything.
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
            eyebrow="How the estimate works"
            title="The assumptions, stated openly."
            description="A calculator is only useful if you can challenge its inputs. Here is exactly what drives each number — and where we deliberately stay conservative."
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
              This tool produces a directional estimate for planning. It is not a quote or a guarantee. The
              free revenue assessment replaces these assumptions with data from your own claims.
            </p>
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Read this before you trust the number"
            title="An estimate is a conversation starter, not a promise."
            description="We do not publish client performance statistics, and the calculator cannot know your payer mix, documentation quality or historical A/R. It is designed to show you where to look, not what you will get."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              {
                title: "Establish a real baseline",
                text: "A billing review uses 90 days of your own claims and remittances instead of assumptions.",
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
              eyebrow="A better baseline"
              icon="Calculator"
              title="Replace the assumptions with your own data"
              caption="A billing review uses 90 days of your claims, remittances and A/R ageing — not industry averages."
              chips={["Illustrative estimates only", "Your data, not averages", "No obligation"]}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Want the estimate built from your actual claims?"
        description="The free revenue assessment replaces assumptions with your own 90 days of data and returns a written findings summary with a recovery range."
      />
    </>
  );
}
