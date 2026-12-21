import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock, FileText, Lock } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import {
  CtaBand,
  FaqList,
  PageHero,
  ProcessTimeline,
  SectionHeading,
  StatsBand,
} from "@/components/sections";
import { RevenueCycleInteractive, WorkflowComparison } from "@/components/interactive";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { ehrSystems, images, providerFaqs } from "@/lib/content";
import { Photo } from "@/components/photo";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "How It Works | Onboarding & RCM Workflow",
  description:
    "See the proposed onboarding sequence for medical billing, including scope definition, secure access, workflow mapping, system checks, daily work and reporting. Onboarding can typically begin within 48–72 hours after documents and EHR access are received.",
  path: "/how-it-works",
});

const onboarding = [
  {
    title: "Documents & access",
    detail:
      "The onboarding plan identifies the required documents, system access, permitted users and responsibilities. TruPaid says it will sign a BAA before PHI is received; confirm the exact safeguards and access process before granting access.",
    time: "Before access",
    icon: "FileText",
  },
  {
    title: "Workflow mapping",
    detail:
      "Your billing lead documents charge entry, coding rules, payer idiosyncrasies, statement policy and escalation preferences.",
    time: "After access is arranged",
    icon: "GitBranch",
  },
  {
    title: "System validation",
    detail:
      "We test claim submission, clearinghouse edits, ERA posting and fee schedules with a small batch before going live.",
    time: "Before cutover",
    icon: "Plug",
  },
  {
    title: "Go live & review",
    detail:
      "Work begins according to the agreed cutover plan. Review cadence, reporting measures and follow-up actions are defined in the engagement scope.",
    time: "After validation",
    icon: "LineChart",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title={
          <>
            A revenue cycle you can see, <span className="text-serif-accent text-evergreen">step by step.</span>
          </>
        }
        description="No black box, no mysterious write-offs, no waiting until month-end to find out what happened. Here is exactly how onboarding works and how your claims move through our team."
        breadcrumbs={[{ label: "How it works", href: "/how-it-works" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Ask an onboarding question</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-faint">Onboarding timeline</p>
              <Badge tone="mint">Typical start window: 48–72 hours*</Badge>
            </div>
            <ol className="mt-4 space-y-3">
              {[
                { label: "Kickoff & BAA", icon: "Handshake" },
                { label: "Access & mapping", icon: "Plug" },
                { label: "Test batch of claims", icon: "Send" },
                { label: "Daily queues live", icon: "Workflow" },
              ].map((step, index) => (
                <li key={step.label} className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-mint/70 text-[0.62rem] font-bold text-pine">
                    {index + 1}
                  </span>
                  <Icon name={step.icon} className="size-3.5 shrink-0 text-accent" />
                  <span className="text-[0.84rem] font-medium text-muted">{step.label}</span>
                  <Check aria-hidden className="ml-auto size-3.5 text-emerald" strokeWidth={3} />
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-faint">
              <Lock className="mt-0.5 size-3 shrink-0" /> *Onboarding can typically begin after required documents and EHR access are received; this is not a go-live deadline. BAA before PHI access; scope and timing are confirmed with the practice.
            </p>
          </div>
        }
      />

      <section className="border-b border-line mesh-soft py-10">
        <div className="shell">
          <StatsBand />
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Engagement lifecycle"
            title="Four phases. Clear deliverables at each."
            description="Most practices move from first assessment to live billing within a week, with old A/R projects running in parallel."
          />
          <ProcessTimeline />
        </div>
      </section>

      <section className="border-y border-line mesh-soft py-16 sm:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="Who does what"
            title="Clear ownership, so nothing sits in a queue."
            description="Revenue leaks happen between handoffs. Every stage of your revenue cycle has a named owner and a documented turnaround target — you never have to guess who is responsible."
            action={
              <Button asChild variant="secondary">
                <Link href="/services">
                  Service detail <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
            <div className="hidden grid-cols-[1.1fr_1fr_0.75fr] gap-4 border-b border-line bg-sage/50 px-6 py-3 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-faint md:grid">
              <span>Stage</span>
              <span>Owner on our team</span>
              <span>Timing (agreed per scope)</span>
            </div>
            <ul className="divide-y divide-line">
              {[
                { stage: "Eligibility & benefits", owner: "Front-end workflow owner", target: "Before service, when in scope" },
                { stage: "Coding & charge capture", owner: "Coding workflow owner", target: "Agreed target" },
                { stage: "Claim scrubbing & submission", owner: "Billing workflow owner", target: "Agreed target" },
                { stage: "Payment & adjustment posting", owner: "Posting workflow owner", target: "Agreed cadence" },
                { stage: "Denials & appeals", owner: "Assigned denial owner", target: "Agreed targets; payer deadlines apply" },
                { stage: "Patient balances & support", owner: "Defined in engagement scope", target: "Agreed cadence" },
                { stage: "Reporting & strategy", owner: "Defined in engagement scope", target: "Agreed review cadence" },
              ].map((row) => (
                <li
                  key={row.stage}
                  className="grid gap-1 px-6 py-4 md:grid-cols-[1.1fr_1fr_0.75fr] md:items-center md:gap-4"
                >
                  <span className="text-[0.88rem] font-semibold text-heading">{row.stage}</span>
                  <span className="text-[0.82rem] text-muted">{row.owner}</span>
                  <span className="num text-[0.78rem] font-semibold text-evergreen">{row.target}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "What we need from you",
                text: "EHR access, payer list, fee schedules, current A/R aging and your patient financial policy.",
                href: "/integrations",
                label: "Systems we support",
              },
              {
                title: "Define the reporting cadence",
                text: "Possible measures include clean-claim rate, days in A/R, denial trends and collections. Confirm definitions, detail and review cadence in the engagement scope.",
                href: "/services/financial-reporting",
                label: "Reporting detail",
              },
              {
                title: "What to verify before data access",
                text: "Review the BAA and confirm access, safeguards, staffing, incident notification and data-return terms for the proposed scope.",
                href: "/security",
                label: "Security & compliance",
              },
            ].map((card) => (
              <Reveal key={card.title}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-paper p-5">
                  <p className="text-[0.92rem] font-semibold text-heading">{card.title}</p>
                  <p className="mt-1.5 flex-1 text-[0.82rem] leading-relaxed text-muted">{card.text}</p>
                  <Link
                    href={card.href}
                    className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen"
                  >
                    {card.label} <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air border-t border-line">
        <div className="shell">
          <SectionHeading
            eyebrow="Explore the revenue cycle"
            title="Pick a stage. See who owns it."
            description="Explore eight stages, common operational friction, the documented workflow response, ownership and timing. Use the arrow keys or click to move through the cycle."
            align="center"
          />
          <div className="mt-10">
            <RevenueCycleInteractive />
          </div>
          <div className="mt-8">
            <WorkflowComparison />
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Onboarding detail"
            title="What the first week actually looks like."
            description="A structured launch, with your team informed at every step. No mystery downtime, no lost charges."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {onboarding.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.05}>
                <div className="flex h-full gap-4 rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-evergreen text-[0.72rem] font-bold text-paper">
                    0{index + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[0.96rem] font-semibold text-heading">{step.title}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-pine">
                        <Clock className="size-2.5" /> {step.time}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">{step.detail}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <details className="group mt-8 rounded-2xl border border-line bg-sage/50 p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <FileText className="size-4 text-evergreen" />
                  <span className="text-[0.95rem] font-semibold text-heading">What we need from you</span>
                </span>
                <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[0.68rem] font-semibold text-muted transition-colors group-open:bg-evergreen group-open:text-on-dark">
                  8 items
                </span>
              </summary>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  "Signed BAA and service agreement",
                  "EHR/PM access with reporting permissions",
                  "Payer list and fee schedules",
                  "Current A/R aging report",
                  "Coding and documentation guidelines",
                  "Provider NPI and credentialing details",
                  "Patient statement / financial policy",
                  "Preferred escalation contacts",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[0.8rem] text-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                  </li>
                ))}
              </ul>
            </details>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line mesh-soft py-14">
        <div className="shell flex flex-col items-center gap-5 text-center">
          <SectionHeading
            eyebrow="Integrations"
            title="We work inside your systems."
            description="No rip-and-replace. Your EHR, clearinghouse, payer contracts and data stay yours."
            align="center"
          />
          <div className="flex flex-wrap justify-center gap-2">
            {ehrSystems.slice(0, 8).map((system) => (
              <span
                key={system}
                className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-[0.8rem] font-medium text-heading/70"
              >
                {system}
              </span>
            ))}
          </div>
          <Button asChild variant="secondary">
            <Link href="/integrations">
              See all supported platforms <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <SectionHeading
            eyebrow="FAQ"
            title="Onboarding questions, answered."
            description="If something here is not covered, send a non-identifying question and the team can clarify the process."
          />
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
              alt="Practice leaders comparing revenue performance charts on laptops"
              eyebrow="Onboarding in practice"
              icon="Workflow"
              title="Plan a controlled cutover around your workflow"
              caption="Agree the required documents, access, payer and fee-schedule checks, test steps, owners and go-live criteria before moving claim volume."
              chips={["Scope before access", "Validation before cutover", "Owners and targets documented"]}
              href="/switching-to-trupaid"
              hrefLabel="Switching checklist"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Ready to discuss your revenue cycle?"
        description="Request a conversation to discuss your workflow, reporting needs and priorities. Any review scope and data requirements are agreed before information is shared."
      />
    </>
  );
}
