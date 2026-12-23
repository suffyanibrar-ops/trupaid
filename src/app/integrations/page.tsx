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
    "Examples of EHR, practice-management and clearinghouse products are listed for reference. Confirm exact system, version, workflow and access compatibility with TruPaid before engagement.",
  path: "/integrations",
});

const steps = [
  {
    title: "Access with the right permissions",
    detail:
      "Before access is granted, confirm the named users, required permissions, authentication requirements and process for changing or revoking access."
  },
  {
    title: "Payer, fee schedule and rule setup",
    detail:
      "If system onboarding is in scope, confirm which payer, fee schedule, place-of-service and claim-edit details need to be reviewed and who will validate them.",
  },
  {
    title: "Test batch before go-live",
    detail:
      "If the proposed system and access allow it, agree a test plan and validation criteria before any cutover or change to claim volume.",
  },
  {
    title: "Documented handoff",
    detail:
      "Agree whether workflows, contact points, escalation paths and any service targets will be documented for the proposed scope.",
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
        description="TruPaid describes its model as working inside a practice's existing systems rather than replacing them. Confirm your EHR, practice-management and clearinghouse fit, access requirements and data terms before agreeing a scope."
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
                Before connecting systems
              </p>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.82rem] text-muted">
              {[
                "Confirm compatibility with your existing systems",
                "Agree users, permissions and access changes in writing",
                "Define validation and cutover steps before go-live",
                "Set data access, return and transition terms in the agreement",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-1.5 border-t border-line pt-3 text-[0.74rem] leading-relaxed text-faint">
              <ShieldCheck className="mt-0.5 size-3 shrink-0" /> TruPaid says it will sign a BAA before any PHI is received.
            </p>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Examples for discussion"
            title="Systems to confirm for your workflow."
            description="The product names below are examples, not a verified compatibility list, certified integrations or a guarantee of support. Confirm the exact product, version, workflow and access model with TruPaid."
          />
          <div className="mt-10">
            <PlatformDirectory groups={integrationGroups} />
          </div>
          <div className="mt-6 rounded-2xl border border-line bg-cream/60 p-5">
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-faint">
              Additional examples
            </p>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">
              {ehrSystems.join(" · ")}
            </p>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-faint">
              These names are supplied as reference examples only. Listing a product does not assert a current integration or compatibility commitment. Confirm the exact workflow and any required permissions directly. Product names are trademarks of their respective owners.
            </p>
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="How integration works"
            title="Topics to settle before a system change."
            description="The sequence, timing, validation work and operational responsibilities should be tailored to the practice and confirmed in the engagement plan."
          />
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.05} className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-evergreen text-[0.72rem] font-bold text-paper">
                    0{index + 1}
                  </span>
                  <div>
                    <p className="text-[0.94rem] font-semibold text-heading">{step.title}</p>
                    <p className="mt-1 text-[0.84rem] leading-relaxed text-muted">{step.detail}</p>
                  </div>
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
              eyebrow="System fit review"
              icon="Plug"
              title="Confirm the workflow before granting access"
              caption="Review the exact EHR, clearinghouse, version, data flows, permissions and responsibilities before deciding whether the proposed work is compatible."
              chips={["Product and version", "Access model", "Scope in writing"]}
              href="/how-it-works"
              hrefLabel="How onboarding works"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Tell us what you run today."
        description="We confirm whether your EHR, practice-management system and clearinghouse fit the proposed workflow before access or service scope is finalized."
        primaryLabel="Ask about your systems"
        primaryHref="/contact"
      />
    </>
  );
}
