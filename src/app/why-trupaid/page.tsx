import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/motion";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { differentiators, providerFaqs, values } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Why TruPaid — Why Practices Choose Us",
  description:
    "Why healthcare practices consider TruPaid Billing: understand its operating model, reporting approach, system fit, security posture and the questions to confirm before an engagement.",
  path: "/why-trupaid",
});

const commitments = [
  {
    title: "You will know who owns what",
    detail: "Confirm the named points of contact, escalation path and communication cadence in the written scope before work begins.",
  },
  {
    title: "We will not publish numbers we cannot prove",
    detail:
      "If reporting is included, agree the measures, source data, definitions and cadence in the engagement scope.",
  },
  {
    title: "We work inside your systems",
    detail: "The proposed workflow, system fit, access requirements and data ownership terms should be confirmed for your specific environment before engagement.",
  },
  {
    title: "Terms are clear before you decide",
    detail:
      "Ask for contract length, renewal, termination notice, fees and any transition obligations in writing before an engagement begins.",
  },
];

const honest = [
  { label: "We are a billing and RCM partner", ok: true },
  { label: "We sign a BAA before receiving PHI", ok: true },
  { label: "We review system fit before an engagement", ok: true },
  { label: "We publish statistics only when verified", ok: true },
  { label: "We claim to be HIPAA “certified”", ok: false },
  { label: "We guarantee a revenue increase", ok: false },
  { label: "We publish contract terms before they are confirmed in writing", ok: false },
  { label: "We present illustrative assumptions as proven client results", ok: false },
  { label: "We replace your EHR or clearinghouse", ok: false },
  { label: "We promise universal payer or EHR compatibility", ok: false },
];

export default function WhyTrupaidPage() {
  return (
    <>
      <PageHero
        eyebrow="Why TruPaid"
        title={
          <>
            A billing partner that behaves like <span className="text-evergreen">part of your team.</span>
          </>
        }
        description="Practices switch billing partners because they cannot see what is happening to their revenue. Our model is built to fix that first."
        breadcrumbs={[{ label: "Why TruPaid", href: "/why-trupaid" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/how-it-works">See how we work</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-faint">
              How we operate
            </p>
            <ul className="mt-3 space-y-2.5">
              {values.map((value) => (
                <li key={value.title} className="flex items-baseline gap-2.5">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-evergreen" />
                  <span>
                    <span className="text-[0.86rem] font-semibold text-heading">{value.title}</span>
                    <span className="ml-1.5 text-[0.8rem] text-muted">— {value.short}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="What makes us different"
              title="Six things that change how a practice feels day to day."
              description="None of these is a marketing claim — each one is a working commitment you can hold us to in a review call."
            />
            <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {differentiators.map((item, index) => (
                <Reveal key={item.title} delay={(index % 2) * 0.05}>
                  <div className="border-t border-line pt-4">
                    <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen/70">
                      0{index + 1}
                    </span>
                    <h3 className="mt-2 text-[0.96rem] font-semibold text-heading">{item.title}</h3>
                    <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{item.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Reveal>
              <figure className="image-frame">
                <Photo
                  src="/images/trupaid-revenue-team.jpg"
                  alt="Illustrative photo of billing specialists reviewing claims at a desk"
                  className="h-[260px] w-full object-cover"
                  loading="lazy"
                />
              </figure>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {commitments.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-line bg-paper p-4">
                    <span className="grid size-7 place-items-center rounded-lg bg-mint/60 text-pine">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <p className="mt-2.5 text-[0.86rem] font-semibold leading-snug text-heading">{item.title}</p>
                    <p className="mt-1 text-[0.78rem] leading-relaxed text-muted">{item.detail}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Straight answers"
            title="What we do and do not claim."
            description="Healthcare buyers are rightly sceptical of billing companies. Here is our position, in writing, so you can judge it."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-2">
            {(["yes", "no"] as const).map((column) => (
              <div key={column} className="rounded-2xl border border-line bg-paper p-5">
                <p
                  className={`text-[0.66rem] font-bold uppercase tracking-[0.14em] ${
                    column === "yes" ? "text-evergreen" : "text-clay"
                  }`}
                >
                  {column === "yes" ? "What we do" : "What we do not claim"}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {honest
                    .filter((item) => (column === "yes" ? item.ok : !item.ok))
                    .map((item) => (
                      <li key={item.label} className="flex items-start gap-2">
                        {item.ok ? (
                          <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} />
                        ) : (
                          <X className="mt-0.5 size-3.5 shrink-0 text-clay" strokeWidth={3} />
                        )}
                        <span className={`text-[0.84rem] leading-snug ${item.ok ? "text-muted" : "text-clay"}`}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-6 max-w-xl text-center text-[0.8rem] leading-relaxed text-faint">
            You can read more about our compliance posture on the{" "}
            <Link href="/security" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              security page
            </Link>
            , and about our measurement approach on{" "}
            <Link
              href="/case-studies"
              className="font-semibold text-evergreen underline-offset-2 hover:underline"
            >
              reporting &amp; measurement
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="FAQ"
              title="The questions that matter most."
              description="Onboarding, specialties, systems, contracts and security."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/faq">All FAQs</Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/switching-to-trupaid">
                    Switching to TruPaid <ArrowUpRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={providerFaqs.slice(0, 7)} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Let's take a closer look at your revenue cycle."
        description="Request a billing review and we will look at your claims, denials and A/R ageing — then tell you what we would change first."
      />
    </>
  );
}
