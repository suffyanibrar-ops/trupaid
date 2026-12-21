import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Plug, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion";
import { PlatformDirectory } from "@/components/platform-directory";
import { CtaBand, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { integrationGroups } from "@/lib/company";
import { ehrSystems } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "EHR, PM & Clearinghouse Integrations",
  description:
    "TruPaid Billing works inside your existing EHR, practice management and clearinghouse — Athenahealth, Epic, eClinicalWorks, AdvancedMD, DrChrono, NextGen, Kareo, TherapyNotes and more.",
  path: "/integrations",
});

const steps = [
  {
    title: "Access with the right permissions",
    detail:
      "We request role-based access limited to the billing and reporting functions we need. Credentials are individual — never shared between staff.",
  },
  {
    title: "Payer, fee schedule and rule setup",
    detail:
      "Your payers, contracted fee schedules, place-of-service defaults and scrub rules are mapped so claims leave correctly from day one.",
  },
  {
    title: "Test batch before go-live",
    detail:
      "A small batch of claims is submitted and tracked end-to-end, including remittance posting, before the full volume switches over.",
  },
  {
    title: "Documented handoff",
    detail:
      "We record the workflow, escalation contacts and turnaround targets in a shared operations document your team can review.",
  },
];

export default function IntegrationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Integrations"
        title={
          <>
            We work inside <span className="text-evergreen">your systems.</span>
          </>
        }
        description="No rip-and-replace, no new billing platform to learn. Our team is provisioned in your EHR, practice management and clearinghouse so your data stays yours and your workflow stays familiar."
        breadcrumbs={[{ label: "Integrations", href: "/integrations" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/contact">
                Ask about your EHR <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/how-it-works">See the onboarding process</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <Plug className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                System-agnostic by design
              </p>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] text-muted">
              {[
                "Keep your EHR, clearinghouse and contracts",
                "Role-based access — never shared logins",
                "Claims tested end-to-end before go-live",
                "Data remains yours if we part ways",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-1.5 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
              <ShieldCheck className="mt-0.5 size-3 shrink-0" /> A BAA is signed before any system access is
              requested.
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Platforms we work in"
            title="Grouped by where you run your practice."
            description="These are the systems our team works in daily. If your platform is not listed, ask — the workflow is usually transferable."
          />
          <div className="mt-10">
            <PlatformDirectory groups={integrationGroups} />
          </div>
          <div className="mt-6 rounded-2xl border border-line bg-cream/60 p-5">
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-faint">
              Also supported across platforms
            </p>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">
              {ehrSystems.join(" · ")}
            </p>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-faint">
              We work inside whatever you run wherever the workflow allows it — we do not claim every system is a
              certified integration. Product names are trademarks of their respective owners.
            </p>
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="How integration works"
            title="Four steps, then the queues go live."
            description="Setup is deliberately boring. We would rather spend a day mapping your payer rules than discover them through denials a month later."
          />
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.05}>
                <li className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-evergreen text-[0.72rem] font-bold text-paper">
                    0{index + 1}
                  </span>
                  <div>
                    <p className="text-[0.94rem] font-semibold text-heading">{step.title}</p>
                    <p className="mt-1 text-[0.84rem] leading-relaxed text-muted">{step.detail}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Keep exploring"
            title="Related pages for providers evaluating a partner."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              { title: "How it works", text: "The four-phase engagement model.", href: "/how-it-works" },
              { title: "Security & HIPAA", text: "Controls, BAA and incident response.", href: "/security" },
              { title: "Services", text: "What we run inside your systems.", href: "/services" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
              >
                <p className="text-[0.94rem] font-semibold text-heading group-hover:text-evergreen">{link.title}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">{link.text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                  Open <ArrowUpRight className="size-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/doctor-docs.jpg"
              alt="Clinician completing patient documentation in a practice"
              eyebrow="Working in your systems"
              icon="Plug"
              title="We adapt to the platform you already run"
              caption="No rip-and-replace. Your EHR, clearinghouse, payer contracts and data stay yours, with individual logins for our team."
              chips={["Major EHR/PM systems", "Clearinghouse agnostic", "No migration"]}
              href="/how-it-works"
              hrefLabel="How onboarding works"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Tell us what you run today."
        description="We will confirm whether we work in your EHR, practice management and clearinghouse before you commit — usually within one business day."
        primaryLabel="Ask about your systems"
        primaryHref="/contact"
      />
    </>
  );
}
