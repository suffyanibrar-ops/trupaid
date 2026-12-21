import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  ComplianceGrid,
  CtaBand,
  FaqList,
  PageHero,
  ProcessTimeline,
  SectionHeading,
  ServiceGrid,
} from "@/components/sections";
import { ServiceFinder } from "@/components/interactive";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { services, providerFaqs } from "@/lib/content";
import { breadcrumbNode, itemListNode, jsonLd, webPageNode,  buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing & RCM Services",
  description:
    "Explore TruPaid Billing's medical billing services: full-cycle RCM, credentialing and enrollment, medical coding, charge and payment posting, A/R follow-up, financial reporting and patient helpdesk.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            One partner for every dollar in your <span className="text-serif-accent text-evergreen">revenue cycle.</span>
          </>
        }
        description="Whether you need a full RCM team or a specific gap covered — coding, credentialing, denials or patient support — our services fit around your existing EHR and staff."
        breadcrumbs={[{ label: "Services", href: "/services" }]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/pricing">View pricing</Link>
            </Button>
          </>
        }
        aside={
          <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-faint">Included services</p>
            <ul className="mt-3 space-y-2">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[0.82rem] font-medium text-muted transition-colors hover:bg-sage hover:text-evergreen"
                  >
                    {service.shortTitle}
                    <ArrowRight className="size-3 text-heading/30" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section className="section-air pb-0">
        <div className="shell">
          <SectionHeading
            eyebrow="Not sure where to start?"
            title="Tell us the problem. We will point you at the service."
            description="Most practices arrive with a symptom rather than a service name. Choose whichever sounds closest — the recommendation updates instantly and nothing is submitted."
          />
          <div className="mt-8">
            <ServiceFinder />
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="What we do"
            title="Accurate, efficient and transparent by design."
            description="Every service is delivered inside your existing systems, with documented turnaround targets, named ownership and reporting you can review with your team."
          />
          <ServiceGrid />
        </div>
      </section>

      <section className="border-y border-line mesh-soft py-16 sm:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="Why bundle"
            title="Fewer handoffs means fewer leaks."
            description="Coding, posting and follow-up share one workflow at TruPaid. Denials are fixed at the source rather than recycled through disconnected teams."
            align="center"
          />
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
            {[
              {
                title: "One accountable owner",
                text: "A named billing lead coordinates coding, posting and A/R so nothing falls between departments.",
              },
              {
                title: "Root-cause fixes",
                text: "Every denial reason is categorized and fed back to coders and front-office workflows monthly.",
              },
              {
                title: "Unified reporting",
                text: "Charges, payments, denials and aging in one view — plus a written monthly summary.",
              },
              {
                title: "No system replacement",
                text: "We adapt to your EHR, clearinghouse and payer setup instead of forcing a platform change.",
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="flex h-full gap-3 rounded-2xl border border-line bg-paper p-5">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-mint text-pine">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <div>
                    <h3 className="text-[0.95rem] font-semibold text-heading">{item.title}</h3>
                    <p className="mt-1 text-[0.84rem] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Engagement model"
            title="A predictable path from assessment to optimization."
            action={
              <Button asChild variant="secondary">
                <Link href="/how-it-works">
                  Full methodology <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <ProcessTimeline />
        </div>
      </section>

      <section className="pb-16 sm:pb-20">
        <div className="shell">
          <div className="rounded-[1.6rem] border border-line bg-paper/70 p-6 sm:p-9">
            <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <SectionHeading
                  eyebrow="Security"
                  title="Compliance is part of the service, not an upsell."
                />
                <p className="mt-4 text-[0.9rem] leading-relaxed text-muted">
                Before protected health information is shared, TruPaid says it will sign a BAA. Confirm the requested access, applicable safeguards, workforce practices and reporting responsibilities in writing for the proposed scope.
                </p>
              </div>
              <ComplianceGrid />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line mesh-soft py-16">
        <div className="shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading eyebrow="Common questions" title="What providers ask before starting." />
          <div className="rounded-2xl border border-line bg-paper px-6 py-2">
            <FaqList items={providerFaqs.slice(0, 5)} />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          webPageNode({
            path: "/services",
            name: "Medical billing and RCM services",
            description:
              "Every revenue cycle service TruPaid Billing provides, from full billing and RCM to coding, denials, A/R, credentialing and prior authorisation.",
            type: "CollectionPage",
          }),
          itemListNode({
            path: "/services",
            name: "TruPaid Billing services",
            items: services.map((service) => ({ name: service.shortTitle, path: `/services/${service.slug}` })),
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
        ])}
      />

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-revenue-team.jpg"
              alt="Medical billing team collaborating on claims at a hospital workstation"
              eyebrow="Inside the team"
              icon="Users"
              title="One accountable team per practice — not a shared queue"
              caption="A named billing lead, coding specialist and A/R workflows learn your EHR, payers and provider preferences."
              chips={["Named billing lead", "Coding specialists", "Daily work queues"]}
              href="/how-it-works"
              hrefLabel="See how we work"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Not sure which service you need? Start with the audit."
        description="We will review your claims, denials and A/R, then recommend the smallest effective engagement — not the biggest one."
      />
    </>
  );
}
