import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Clock, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { businessFacts } from "@/lib/business-facts";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Switching to TruPaid — Transition Process",
  description:
    "A practical medical billing transition checklist: clarify aged A/R ownership, keep your existing EHR, validate payer access and agree on a controlled cutover plan.",
  path: "/switching-to-trupaid",
});

const phases = [
  {
    step: "01",
    title: "Decide what happens to old A/R",
    detail:
      "The single biggest risk in a billing transition is aged A/R falling into a gap. Before anything moves, agree who works the open balances: your outgoing biller, your in-house team, or us as a separate cleanup project.",
    watchOut: "Watch for: balances left unworked because both sides assume the other is handling them.",
  },
  {
    step: "02",
    title: "Secure access and sign the BAA",
    detail:
      "TruPaid says it will sign a business associate agreement before receiving PHI. Agree in writing which users need EHR and clearinghouse access, the required permissions and how access is changed or revoked before a transition begins.",
    watchOut: "Watch for: requests for shared logins or full administrator access from any billing partner.",
  },
  {
    step: "03",
    title: "Map payers, fee schedules and rules",
    detail:
      "Your payers, contracted rates, place-of-service defaults and scrub rules are configured before claims go out. This is the step that prevents the denial wave that often follows a switch.",
    watchOut: "Watch for: a cutover that begins without validating payer IDs after the change.",
  },
  {
    step: "04",
    title: "Run a test batch end to end",
    detail:
      "We submit a small batch of claims and follow them through adjudication and payment posting. Only once remittance posting reconciles do we move the full volume across.",
    watchOut: "Watch for: going live on 100% of volume without a controlled batch first.",
  },
  {
    step: "05",
    title: "Move the daily queues",
    detail:
      "Agree the cutover date, scope and queue owners before responsibilities move. Onboarding can typically begin within 48–72 hours after documents and EHR access are received; the time to go live depends on payer setup, testing and the agreed workflow.",
    watchOut: "Watch for: a transition that stops charge entry for more than a day.",
  },
  {
    step: "06",
    title: "Reconcile month one against your baseline",
    detail:
      "We reconcile the first full month manually — charges, payments, adjustments and credits — and compare it with your baseline. Discrepancies found in month one are fixable; the same issues found in month three are usually write-offs.",
    watchOut: "Watch for: no baseline, which makes improvement impossible to prove later.",
  },
];

export default function SwitchingPage() {
  return (
    <>
      <PageHero
        eyebrow="Switching to TruPaid"
        title={
          <>
            Change billing partners <span className="text-evergreen">with a controlled transition plan.</span>
          </>
        }
        description="Transitions can expose gaps in aged A/R ownership, payer enrollment or charge entry. Use this checklist to decide what must be documented, tested and assigned before the cutover."
        breadcrumbs={[{ label: "Switching to TruPaid", href: "/switching-to-trupaid" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/how-it-works">
                Our process <ArrowRight className="size-4" />
              </Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <Clock className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                Typical timeline
              </p>
            </div>
            <p className="mt-3 text-[0.86rem] leading-relaxed text-muted">
              {businessFacts.onboarding.statement}.
            </p>
            <p className="mt-2 text-[0.78rem] leading-relaxed text-faint">
              Aged A/R cleanup runs as a separate parallel project so it never delays new claim submission.
            </p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[0.8rem] text-muted">
              {[
                "You keep your EHR and clearinghouse",
                "Transition responsibilities set out in writing",
                "Contract term and fees clarified before starting",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="The transition plan"
            title="Six steps, with one thing to watch at each."
            description="Every phase below has a failure mode we have seen before. Naming it up front is how a transition stays boring."
            action={
              <Button asChild variant="secondary">
                <Link href="/integrations">
                  Systems we work in <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <ol className="mt-10 space-y-3">
            {phases.map((phase, index) => (
              <Reveal key={phase.step} delay={index * 0.04}>
                <li className="grid gap-4 rounded-2xl border border-line bg-paper p-6 sm:grid-cols-[auto_1fr] sm:gap-6">
                  <span className="grid size-11 place-items-center rounded-full bg-evergreen text-[0.76rem] font-bold text-paper">
                    {phase.step}
                  </span>
                  <div>
                    <h2 className="font-display text-[1.08rem] font-semibold tracking-[-0.02em] text-heading">
                      {phase.title}
                    </h2>
                    <p className="mt-2 max-w-2xl text-[0.88rem] leading-relaxed text-muted">{phase.detail}</p>
                    <p className="mt-2.5 inline-flex rounded-lg bg-sage/70 px-3 py-1.5 text-[0.76rem] font-medium text-pine">
                      {phase.watchOut}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Leaving a current biller?"
              title="What to ask before you cancel."
              description="A short checklist that protects you regardless of which partner you choose next."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/security">
                    <ShieldCheck className="size-3.5" /> Security &amp; compliance
                  </Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/faq">
                    FAQ <ArrowUpRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              "Get a current A/R ageing report by payer, before access is removed.",
              "Export claim history and remittance data while you still have access.",
              "Confirm who works claims already in flight — and get it in writing.",
              "List every payer enrollment, CAQH attestation and revalidation date.",
              "Check whether any payer ID will change, and re-test after the switch.",
              "Ask how patient payments taken at the front desk will be reconciled.",
            ].map((item, index) => (
              <Reveal key={item} delay={index * 0.04}>
                <li className="flex h-full items-start gap-2.5 rounded-xl border border-line bg-paper p-4">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald" strokeWidth={3} />
                  <span className="text-[0.84rem] leading-snug text-muted">{item}</span>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-credentialing.jpg"
              alt="Team comparing documents during a billing transition"
              eyebrow="Protect your revenue"
              icon="ShieldCheck"
              title="The old A/R is where transitions leak"
              caption="Agree who works open balances before anything moves. Then map payers, test a batch, and reconcile month one against a baseline."
              chips={["Six-step plan", "One hop, no gap", "Month-one reconciliation"]}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Start with the assessment, not the contract."
        description="We review your claims, denials and A/R ageing and show you the findings. If switching is not the answer for your practice, we will say so."
      />
    </>
  );
}
