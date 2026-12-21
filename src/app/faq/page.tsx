import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { company, patientFaqs, pricingFaqs, providerFaqs } from "@/lib/content";
import { faqStages, hubQuestions } from "@/lib/faq";
import { IconBadge } from "@/components/icon";
import { breadcrumbNode, buildMetadata, faqNode, jsonLd, webPageNode } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing FAQ for Providers & Patients | TruPaid Billing",
  description:
    "Direct answers on medical billing and revenue cycle management: what billing companies do, why claims are denied, A/R and credentialing basics, onboarding, security and patient billing questions.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Help center"
        title={
          <>
            Clear answers, <span className="text-serif-accent text-evergreen">before you ask twice.</span>
          </>
        }
        description="Separate sections for healthcare providers evaluating a billing partner and patients with questions about a statement. Still stuck? Send a non-identifying question to our team."
        breadcrumbs={[{ label: "FAQ", href: "/faq" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/contact">
                Ask our team <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={`tel:${company.phoneHref}`}>
                <Phone className="size-4" /> {company.phone}
              </a>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-faint">On this page</p>
            <div className="mt-3 space-y-1">
              {[
                { label: "Provider questions", href: "#providers" },
                { label: "Pricing questions", href: "#pricing" },
                { label: "Patient billing questions", href: "#patients" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg px-2 py-2 text-[0.84rem] font-medium text-muted transition-colors hover:bg-sage hover:text-evergreen"
                >
                  {item.label} <ArrowRight className="size-3 text-heading/30" />
                </a>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-sage/60 p-3">
              <p className="text-[0.78rem] font-semibold text-heading">Patient with a bill?</p>
              <p className="mt-1 text-[0.74rem] leading-relaxed text-muted">
                Look up your statement securely or request a callback.
              </p>
              <Link href="/patient-helpdesk" className="link-underline mt-2 text-[0.76rem]">
                Patient helpdesk <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        }
      />

      {/* AEO: questions grouped by buying stage. These answers are the canonical
          copy for each question; no other page repeats them. */}
      <section id="questions" className="section-air scroll-mt-24 border-t border-line">
        <div className="shell">
          <SectionHeading
            eyebrow="Common questions"
            title="Straight answers, grouped by where you are in the process."
            description="Definitions first, then diagnosis, then how to compare partners and what happens if you switch. Each answer links to the page that covers the work in detail."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {faqStages.map((stage, index) => {
              const items = hubQuestions.filter((item) => item.stage === stage.id);
              if (!items.length) return null;
              return (
                <Reveal key={stage.id} delay={(index % 2) * 0.05}>
                  <div className="h-full rounded-2xl border border-line bg-paper p-6 shadow-soft">
                    <h2 className="flex items-center gap-2.5 font-display text-[1.15rem] font-semibold tracking-[-0.02em] text-heading">
                      <IconBadge
                        name={
                          {
                            awareness: "MessageCircleQuestion",
                            problem: "ShieldAlert",
                            solution: "ListChecks",
                            vendor: "Users",
                            implementation: "Workflow",
                            operations: "ChartNoAxesCombined",
                          }[stage.id] ?? "MessageCircleQuestion"
                        }
                        size="sm"
                        tone="soft"
                      />
                      {stage.label}
                    </h2>
                    <p className="mt-1 text-[0.8rem] leading-relaxed text-faint">{stage.blurb}</p>
                    <div className="mt-4">
                      <FaqList items={items.map((item) => ({ q: item.q, a: item.a }))} />
                    </div>
                    {items.some((item) => item.service) ? (
                      <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3 text-[0.76rem] text-faint">
                        <span className="font-semibold uppercase tracking-[0.1em]">Related</span>
                        {Array.from(new Set(items.map((item) => item.service).filter(Boolean))).map((href) => (
                          <Link
                            key={href as string}
                            href={href as string}
                            className="rounded-full border border-line px-2.5 py-1 font-medium text-muted transition-colors hover:border-evergreen/40 hover:text-evergreen"
                          >
                            {String(href).replace("/services/", "").replace(/-/g, " ")}
                          </Link>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-6 text-[0.8rem] text-faint">
            Looking for the detailed version of a definition?{" "}
            <Link href="/guides" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              Medical billing guides
            </Link>{" "}
            and the{" "}
            <Link href="/provider-resources" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              revenue cycle glossary
            </Link>{" "}
            go further.
          </p>
        </div>
      </section>

      <section id="providers" className="section-air scroll-mt-24">
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="For providers"
              title="Working with TruPaid."
              description="Onboarding, specialties, EHR support, security and reporting — the operational questions practice leaders ask most."
            />
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={providerFaqs} />
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-24 border-y border-line mesh-soft py-16">
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <SectionHeading
              eyebrow="Pricing & terms"
              title="No hidden lines."
              description="How our percentage-of-collections model works, what is included and how projects are scoped."
            />
            <Reveal delay={0.05}>
              <Button asChild variant="secondary" className="mt-5">
                <Link href="/pricing">
                  View pricing plans <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={pricingFaqs} />
          </div>
        </div>
      </section>

      <section id="patients" className="section-air scroll-mt-24">
        <div className="shell grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="For patients"
              title="Understanding your bill."
              description="Billing questions are stressful. Here are plain-language answers to the ones we hear most — and a real person to call if you need more."
            />
            <Reveal delay={0.05}>
              <div className="mt-5 rounded-2xl border border-line bg-paper p-4">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-faint">Patient helpdesk</p>
                <a href={`tel:${company.phoneHref}`} className="num mt-1 block text-[1.05rem] font-semibold text-heading">
                  {company.phone}
                </a>
                <p className="text-[0.76rem] text-faint">{company.hours}</p>
                <Link href="/patient-helpdesk" className="link-underline mt-2 text-[0.78rem]">
                  Look up a statement <ArrowRight className="size-3" />
                </Link>
              </div>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={patientFaqs} />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          webPageNode({
            path: "/faq",
            name: "Medical billing FAQ for providers and patients",
            description:
              "Direct answers on medical billing, revenue cycle management, denials, A/R, credentialing, onboarding, security and patient billing.",
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
          faqNode(
            hubQuestions.map((item) => ({ q: item.q, a: item.a })),
            "/faq",
          ),
        ])}
      />

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-helpdesk.jpg"
              alt="Practitioner consulting a patient in a bright clinic room"
              eyebrow="Still have questions?"
              icon="MessageCircleQuestion"
              title="Ask a revenue specialist directly"
              caption="If an answer is not here, send a non-identifying question. The team can review it and follow up using your contact details."
              chips={["Providers & patients", "Non-identifying questions", "Scope clarified first"]}
              href="/contact"
              hrefLabel="Contact our team"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Didn't find your answer?"
        description="Send us a non-identifying question directly. The team can review it and follow up using the contact details you provide."
        primaryLabel="Contact our team"
        primaryHref="/contact"
      />
    </>
  );
}
