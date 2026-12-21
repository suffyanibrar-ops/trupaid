import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileText, Info, ShieldCheck } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { honestLimits } from "@/lib/business-facts";
import { illustrativeEngagement, resultsFramework } from "@/lib/company";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Reporting & Measurement — How We Evaluate Performance",
  description:
    "Learn how to define revenue-cycle measures, select source data and compare periods responsibly. No client case studies are published without written permission.",
  path: "/case-studies",
});

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Reporting & measurement"
        title={
          <>
            We would rather show you <span className="text-evergreen">the method than a number.</span>
          </>
        }
        description="Published performance figures are only useful when their source, definitions and period are clear. This page explains how to define measures and compare them responsibly. Client outcomes are not presented without verification and written approval."
        breadcrumbs={[{ label: "Results & case studies", href: "/case-studies" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/why-trupaid">Why TruPaid</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <Info className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                A note on statistics
              </p>
            </div>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
              Earlier versions of this website displayed clean-claim rates, days-in-A/R figures, testimonials and
              client outcomes that were not supported by verified client data. They have been removed.
            </p>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">
              We will publish real engagements — with measurement period, method and written permission — as
              soon as they are approved.
            </p>
            <Link href="/security" className="link-underline mt-3 text-[0.78rem]">
              <ShieldCheck className="size-3.5" /> Security &amp; compliance <ArrowRight className="size-3" />
            </Link>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Our measurement approach"
            title="Three things make a result defensible."
            description="If a billing partner cannot explain these three, their improvement claim cannot be checked. Ours is built so that you can."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {resultsFramework.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-paper p-6">
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine">
                    <Icon name={item.icon} className="size-4.5" strokeWidth={1.8} />
                  </span>
                  <h2 className="mt-4 text-[1.02rem] font-semibold text-heading">{item.title}</h2>
                  <p className="mt-2 flex-1 text-[0.86rem] leading-relaxed text-muted">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Illustrative example"
              title={illustrativeEngagement.title}
              description={illustrativeEngagement.disclaimer}
            />
            <ol className="mt-6 space-y-3">
              {illustrativeEngagement.steps.map((step, index) => (
                <Reveal key={step} delay={index * 0.04}>
                  <li className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-evergreen text-[0.72rem] font-bold text-paper">
                      0{index + 1}
                    </span>
                    <p className="text-[0.88rem] leading-relaxed text-muted">{step}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal delay={0.08}>
            <div className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                  <FileText className="size-4" />
                </span>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                  Ask what can be shared
                </p>
              </div>
              <ul className="mt-4 space-y-2.5">
                {[
                  "Ask whether a sample report can be shared for the proposed scope.",
                  "Confirm reporting definitions and source-system fields before comparison.",
                  "Discuss whether baseline analysis is included in the engagement.",
                  "Ask about client references only where a client has consented to be contacted.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[0.86rem] leading-relaxed text-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-line pt-3 text-[0.76rem] leading-relaxed text-faint">
                Sample-report and reference availability depends on permission and the agreed engagement scope. Ask before expecting either to be provided.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/request-billing-review">
                    Ask about sample reporting <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/how-it-works">Our process</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Related"
            title="How the work is delivered."
            description="Results are a product of the operating model. These pages explain how that model works day to day."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              { title: "Our process", text: "Onboarding and daily operations.", href: "/how-it-works" },
              { title: "Denial management", text: "How denials are triaged and appealed.", href: "/services/denial-management-appeals" },
              { title: "A/R management", text: "How open balances are worked.", href: "/services/ar-management" },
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
          <p className="mx-auto mt-7 max-w-2xl text-center text-[0.78rem] leading-relaxed text-faint">
            {honestLimits[1]} {honestLimits[0]}
          </p>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-analytics.jpg"
              alt="Revenue cycle specialists reviewing a performance report"
              eyebrow="Reporting approach"
              icon="ChartPie"
              title="Agree the measures before the work"
              caption="Discuss candidate measures such as clean-claim rate, days in A/R and denial trends; confirm definitions, source data, cadence and detail in writing."
              chips={["Definitions agreed", "Cadence scoped", "Sources identified"]}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Let's take a closer look at your revenue cycle."
        description="A billing review establishes your baseline from your own reports — the first step in being able to prove improvement later."
      />
    </>
  );
}
