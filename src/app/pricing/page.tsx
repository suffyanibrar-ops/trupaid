import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus, ShieldCheck } from "lucide-react";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { ModelComparison } from "@/components/service-explorer";
import { IconBadge } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { pricingAddOns, pricingFaqs, pricingPlans } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing Pricing & Plans",
  description:
    "Transparent medical billing and RCM pricing from TruPaid. Percentage-of-collections plans, no setup fees, no long-term contracts, plus standalone coding, credentialing and A/R recovery options.",
  path: "/pricing",
});

const comparison = [
  { feature: "Eligibility verification", essentials: true, full: true, enterprise: true },
  { feature: "Charge entry & claim scrubbing", essentials: true, full: true, enterprise: true },
  { feature: "Payment posting & reconciliation", essentials: true, full: true, enterprise: true },
  { feature: "A/R follow-up", essentials: "30–90 days", full: "All buckets", enterprise: "All buckets" },
  { feature: "Certified medical coding", essentials: false, full: true, enterprise: true },
  { feature: "Denial appeals & root-cause analysis", essentials: false, full: true, enterprise: true },
  { feature: "Credentialing support", essentials: false, full: "Included", enterprise: "Full lifecycle" },
  { feature: "Patient helpdesk", essentials: false, full: true, enterprise: true },
  { feature: "Live KPI dashboard", essentials: "Standard", full: true, enterprise: "Custom BI" },
  { feature: "Monthly strategy review", essentials: false, full: true, enterprise: "Quarterly exec review" },
  { feature: "Dedicated team & SLAs", essentials: false, full: "Named lead", enterprise: "Custom SLA" },
];

function Cell({ value, label }: { value: boolean | string; label: string }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center gap-1 text-emerald">
        <Check className="size-4" strokeWidth={3} />
        <span className="sr-only">{label}: included</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex flex-col items-center gap-0.5 text-faint">
        <Minus className="size-4" />
        <span className="text-[0.6rem] font-medium uppercase tracking-[0.08em]">Not included</span>
      </span>
    );
  }
  return <span className="text-[0.78rem] font-medium text-heading">{value}</span>;
}

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Transparent pricing. <span className="text-serif-accent text-evergreen">No surprise fees.</span>
          </>
        }
        description="Most practices choose a percentage of monthly collections — no setup fees, no software licenses and no long-term contracts. Your final quote is confirmed after the free assessment."
        breadcrumbs={[{ label: "Pricing", href: "/pricing" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Talk to sales</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald" />
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-faint">Our pricing promise</p>
            </div>
            <ul className="mt-3 space-y-2.5">
              {[
                "No setup or implementation fees",
                "Month-to-month with 30-day notice",
                "You own your data and systems",
                "No charge for onboarding support",
                "Recovery projects quoted upfront",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[0.82rem] text-muted">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <div className="grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan, index) => (
              <Reveal key={plan.name} delay={index * 0.06}>
                <div
                  className={`relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border p-6 sm:p-7 ${
                    plan.featured
                      ? "border-transparent mesh-dark text-on-dark shadow-lift"
                      : "border-line bg-paper shadow-soft"
                  }`}
                >
                  {plan.featured ? (
                    <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
                  ) : null}
                  <div className="relative">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={plan.featured ? "dark" : "mint"}>{plan.badge}</Badge>
                      {plan.featured ? (
                        <span className="rounded-full bg-gold px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-ink">
                          Best value
                        </span>
                      ) : null}
                    </div>
                    <h2
                      className={`mt-5 flex items-center gap-2.5 text-[1.15rem] font-semibold ${
                        plan.featured ? "text-on-dark" : "text-heading"
                      }`}
                    >
                      <IconBadge
                        name={["FileText", "Workflow", "Building2"][index] ?? "FileText"}
                        size="sm"
                        tone={plan.featured ? "outline" : "mint"}
                      />
                      {plan.name}
                    </h2>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span
                        className={`font-display font-semibold text-[2.4rem] leading-none tracking-[-0.04em] ${
                          plan.featured ? "text-mint" : "text-accent"
                        }`}
                      >
                        {plan.price}
                      </span>
                      <span className={`w-28 text-[0.76rem] leading-tight ${plan.featured ? "text-on-dark/60" : "text-faint"}`}>
                        {plan.unit}
                      </span>
                    </div>
                    <p className={`mt-3 text-[0.84rem] leading-relaxed ${plan.featured ? "text-on-dark/75" : "text-muted"}`}>
                      {plan.description}
                    </p>
                    <Button
                      asChild
                      size="md"
                      variant={plan.featured ? "gold" : "secondary"}
                      className="mt-5 w-full"
                    >
                      <Link href={plan.featured ? "/request-billing-review" : "/contact"}>
                        {plan.cta} <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                    <ul className="mt-6 space-y-2.5 border-t pt-5 text-[0.83rem]"
                      style={{ borderColor: plan.featured ? "rgba(255,255,255,0.12)" : "rgba(12,64,49,0.1)" }}
                    >
                      {plan.features.map((feature) => (
                        <li key={feature} className={`flex items-start gap-2 ${plan.featured ? "text-on-dark/80" : "text-muted"}`}>
                          <Check
                            className={`mt-0.5 size-3.5 shrink-0 ${plan.featured ? "text-mint" : "text-emerald"}`}
                            strokeWidth={3}
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-center text-[0.74rem] text-faint">
            Indicative pricing shown for planning purposes. Final rates depend on specialty, claim volume,
            coding requirements and credentialing scope. Percentage plans are based on monthly collections.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface2 py-16">
        <div className="shell">
          <SectionHeading
            eyebrow="Compare plans"
            title="What is included at each tier."
            description="Start where you are. Most practices move up a tier once coding and denial management are proven."
          />
          <Reveal>
            <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-paper shadow-soft">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-sage/50">
                    <th className="px-5 py-4 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-faint">Feature</th>
                    <th className="px-4 py-4 text-center text-[0.7rem] font-bold uppercase tracking-[0.12em] text-faint">Essentials</th>
                    <th scope="col" className="px-4 py-4 text-center text-[0.7rem] font-bold uppercase tracking-[0.12em] text-evergreen">Full RCM</th>
                    <th className="px-4 py-4 text-center text-[0.7rem] font-bold uppercase tracking-[0.12em] text-faint">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row, index) => (
                    <tr key={row.feature} className={index % 2 === 0 ? "bg-transparent" : "bg-cream/40"}>
                      <th scope="row" className="border-b border-line px-5 py-3 text-left text-[0.82rem] font-medium text-muted">
                        {row.feature}
                      </th>
                      <td className="border-b border-line px-4 py-3 text-center">
                        <Cell value={row.essentials} label="Essentials" />
                      </td>
                      <td className="border-b border-line bg-mint/20 px-4 py-3 text-center">
                        <Cell value={row.full} label="Full RCM Partner" />
                      </td>
                      <td className="border-b border-line px-4 py-3 text-center">
                        <Cell value={row.enterprise} label="Enterprise" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Which model fits"
            title="In-house, outsourced, or a bit of both."
            description="Before choosing a plan, it helps to know which operating model suits your practice. This compares all three factually — including where in-house billing is the better answer."
            action={
              <Button asChild variant="secondary">
                <Link href="/why-trupaid">
                  How we work <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10">
            <Reveal>
              <ModelComparison />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Standalone services"
            title="Need one specific piece? That works too."
            description="Project and standalone pricing for practices that want a defined scope, a cleanup project or support for an internal biller."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pricingAddOns.map((addOn, index) => (
              <Reveal key={addOn.name} delay={(index % 3) * 0.05}>
                <div className="flex h-full flex-col justify-between rounded-xl border border-line bg-paper p-5">
                  <div>
                    <h3 className="text-[0.9rem] font-semibold text-heading">{addOn.name}</h3>
                    <p className="mt-1 text-[0.76rem] text-faint">{addOn.note}</p>
                  </div>
                  <p className="num mt-3 text-[0.92rem] font-semibold text-evergreen">{addOn.price}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface2 py-16">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <SectionHeading
            eyebrow="Pricing FAQ"
            title="The details practices ask about."
            description="Everything from contract terms to clearinghouse costs. If we have missed something, ask us directly."
          />
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={pricingFaqs} />
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-analytics.jpg"
              alt="Analyst reviewing financial charts and notes beside a laptop"
              eyebrow="How engagements are priced"
              icon="Calculator"
              title="A percentage of collections — or a scoped project fee"
              caption="Your rate depends on specialty, volume, coding workload and credentialing. It is confirmed in writing after the billing review."
              chips={["No setup fee", "Month-to-month", "Project work quoted upfront"]}
              href="/request-billing-review"
              hrefLabel="Get a custom quote"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Get a quote built on your actual numbers."
        description="Complete the free assessment and we will scope the right plan with a written proposal — including expected recovery and reporting cadence."
        primaryLabel="Request a Billing Review"
      />
    </>
  );
}
