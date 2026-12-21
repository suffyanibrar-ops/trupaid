import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2, Lock, ShieldCheck } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { securityFaqs, securityPillars } from "@/lib/company";
import { compliance } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Security & BAA Diligence",
  description:
    "Review TruPaid Billing's business associate agreement posture and the security, access, staffing, incident-response and data-handling questions practices should confirm before sharing PHI.",
  path: "/security",
});

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security & diligence"
        title={
          <>
            Confirm the safeguards <span className="text-evergreen">before PHI access.</span>
          </>
        }
        description="TruPaid will sign a business associate agreement before receiving protected health information. This page sets out questions to resolve about controls, access, staffing and data handling before sharing any records."
        breadcrumbs={[{ label: "Security", href: "/security" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/contact">
                Request our security overview <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/privacy-policy">Read the privacy policy</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine">
                <FileCheck2 className="size-4" />
              </span>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">
                Before any data moves
              </p>
            </div>
            <p className="mt-3 text-[0.88rem] font-semibold text-heading">A BAA before PHI access.</p>
            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">
              TruPaid says it will sign a business associate agreement before receiving PHI. Confirm the final agreement and security details for your engagement.
            </p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[0.8rem] text-muted">
              {["Who can access your systems?", "How is data protected and stored?", "Are subcontractors involved?", "What incident process applies?"].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Lock className="mt-0.5 size-3 shrink-0 text-evergreen" /> {item}
                  </li>
                ),
              )}
            </ul>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Diligence checklist"
            title="Eight areas to verify before access."
            description="Use these questions to evaluate the actual policies, systems and evidence for the proposed engagement. Ask for written answers; do not infer a control from a general statement."
          />
          <div className="mt-10 space-y-8">
            {(["Agreements & access", "Data handling", "People", "Monitoring & response"] as const).map((group) => {
              const pillars = securityPillars.filter((pillar) => pillar.group === group);
              if (!pillars.length) return null;
              return (
                <div key={group}>
                  <h3 className="flex items-center gap-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-evergreen">
                    {group}
                    <span aria-hidden className="h-px flex-1 bg-line" />
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {pillars.map((pillar) => (
                      <Reveal key={pillar.title}>
                        <div className="flex h-full gap-4 rounded-2xl border border-line bg-paper p-5">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint/60 text-pine">
                            <Icon name={pillar.icon} className="size-4.5" strokeWidth={1.8} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[0.94rem] font-semibold leading-snug text-heading">{pillar.title}</p>
                            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{pillar.description}</p>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Standards and evidence"
              title="Ask for specifics, not a badge."
              description="Review the actual controls, policies and evidence applicable to the proposed engagement rather than relying on a general compliance label."
            />
            <Reveal delay={0.05}>
              <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                <p className="text-[0.8rem] leading-relaxed text-muted">
                  For the underlying requirements, see the U.S. Department of Health &amp; Human Services{" "}
                  <a
                    href="https://www.hhs.gov/hipaa/index.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-evergreen underline-offset-2 hover:underline"
                  >
                    HIPAA privacy and security resources
                  </a>
                  . We describe our own posture in plain terms and do not assert certifications we do not hold.
                </p>

                <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                  <ShieldCheck className="size-3.5" /> Not a certification claim
                </p>
                <p className="mt-2 text-[0.84rem] leading-relaxed text-muted">
                  TruPaid does not claim HIPAA, SOC 2 or HITRUST certification. It states that a BAA will be signed before PHI is received. Ask which specific policies, control evidence and processor details can be reviewed for your proposed scope.
                </p>
              </div>
            </Reveal>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {compliance.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-9 place-items-center rounded-lg bg-paper text-pine shadow-soft">
                    <Icon name={item.icon} className="size-4" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-3.5 text-[0.92rem] font-semibold text-heading">{item.title}</h3>
                  <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Security FAQ"
              title="The questions compliance teams ask."
              description="Business associate status, staffing model, data return and fraud prevention."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/terms-of-service">Terms of service</Link>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <Link href="/faq">All FAQs</Link>
                </Button>
              </div>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={securityFaqs} />
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-technology.jpg"
              alt="Compliance documents and a laptop on a clean desk"
              eyebrow="Before patient data is shared"
              icon="LockKeyhole"
              title="Agree the access and safeguards in writing"
              caption="Review the BAA, access permissions, data handling, staffing, incident notification and data-return terms for your engagement before granting PHI access."
              chips={["BAA before PHI", "Controls verified in diligence", "Terms documented"]}
              href="/hipaa-privacy"
              hrefLabel="HIPAA privacy information"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Have security questions before a review?"
        description="Contact the team with a non-identifying question. Confirm which policy documents and control evidence can be shared for your proposed scope before any PHI access."
        primaryLabel="Contact our team"
        primaryHref="/contact"
      />
    </>
  );
}
