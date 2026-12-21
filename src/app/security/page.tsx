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
  title: "Security & HIPAA Compliance",
  description:
    "How TruPaid Billing protects patient and claims data: business associate agreements, role-based access, encryption, workforce training, exclusion screening and incident response.",
  path: "/security",
});

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security & compliance"
        title={
          <>
            Patient data is treated like <span className="text-evergreen">clinical data.</span>
          </>
        }
        description="Billing requires access to protected health information, so security is designed into how we staff, train and audit the work — not added at the end."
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
            <p className="mt-3 text-[0.88rem] font-semibold text-heading">A signed BAA, every time.</p>
            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">
              We execute a HIPAA business associate agreement before access is granted, with subcontractors
              bound to the same terms.
            </p>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[0.8rem] text-muted">
              {["Role-based, minimum-necessary access", "Encrypted data exchange", "Annual HIPAA training", "Documented incident response"].map(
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
            eyebrow="Our controls"
            title="Eight controls that carry the weight."
            description="These are the practices we can evidence in a diligence review. Ask for our security overview and we will walk through each one."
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
              eyebrow="Standards we align to"
              title="Compliance, described plainly."
              description="We describe our program the way we would explain it to your compliance officer — what we do, why it matters and what evidence exists."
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
                  TruPaid is not a software vendor and does not claim SOC 2 or HITRUST certification. We operate
                  as a HIPAA business associate and align payment handling with PCI DSS through validated
                  processors. We will share our policies, training records and BAA template during diligence.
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
              eyebrow="Handling patient data"
              icon="LockKeyhole"
              title="A signed business associate agreement before access is granted"
              caption="Role-based access, encrypted exchange and documented incident response — described in plain terms, with no certifications we do not hold."
              chips={["BAA before PHI", "Role-based access", "Annual training"]}
              href="/hipaa-privacy"
              hrefLabel="HIPAA privacy information"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Send us your security questionnaire."
        description="We will return our security overview, BAA template and answers to your diligence questions — before you commit to anything."
        primaryLabel="Contact our team"
        primaryHref="/contact"
      />
    </>
  );
}
