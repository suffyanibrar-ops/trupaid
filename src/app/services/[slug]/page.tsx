import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { services, specialtyGroups } from "@/lib/content";
import { ServiceHeroVisual, SnapshotStrip } from "@/components/service-visuals";
import { breadcrumbNode, buildMetadata, faqNode, jsonLd, serviceNode, webPageNode } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) return { title: "Service not found" };
  return buildMetadata({
    title: service.title,
    description: service.summary,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();

  const related = services.filter((item) => item.slug !== service.slug).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow="Service"
        title={
          <>
            {service.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-serif-accent text-evergreen">{service.title.split(" ").slice(-1)}</span>
          </>
        }
        description={`${service.tagline} Listed capabilities are examples of possible scope, not a guarantee of availability. Confirm system fit, roles, deliverables and targets in writing before engagement.`}
        breadcrumbs={[
          { label: "Services", href: "/services" },
          { label: service.shortTitle, href: `/services/${service.slug}` },
        ]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href="/request-billing-review">
                Discuss this service <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Talk to a specialist</Link>
            </Button>
          </>
        }
        aside={
          <div className="space-y-3">
            <ServiceHeroVisual slug={service.slug} />
            <SnapshotStrip
              icon={service.icon}
              title={service.shortTitle}
              metrics={service.metrics}
              idealFor={service.idealFor.slice(0, 3)}
            />
          </div>
        }
      />

      <section className="section">
        <div className="shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <SectionHeading eyebrow="Overview" title="What this service covers." />
            <div className="mt-5 space-y-4 text-[0.96rem] leading-relaxed text-muted">
              {service.overview.map((paragraph, index) => (
                <Reveal key={paragraph.slice(0, 24)} delay={index * 0.05}>
                  <p>{paragraph}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1}>
              <div className="mt-7 rounded-2xl border border-line bg-sage/60 p-5">
                <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                  <Sparkles className="size-3.5" /> What you receive
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[0.82rem] text-muted">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div>
            <div className="rounded-2xl border border-line bg-paper p-6 shadow-soft">
              <h3 className="text-[1.02rem] font-semibold text-heading">Included in the program</h3>
              <div className="mt-4 space-y-3">
                {service.features.map((feature) => (
                  <div key={feature.title} className="border-b border-line pb-3 last:border-0 last:pb-0">
                    <p className="text-[0.88rem] font-semibold text-heading">{feature.title}</p>
                    <p className="mt-0.5 text-[0.8rem] leading-relaxed text-muted">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-transparent gradient-ink p-6 text-on-dark">
              <h3 className="text-[1rem] font-semibold">Why it matters</h3>
              <ul className="mt-3 space-y-2">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2 text-[0.85rem] text-on-dark/75">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-mint" strokeWidth={3} />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface2 py-16">
        <div className="shell">
          <SectionHeading
            eyebrow="How we run it"
            title="A documented process with clear ownership."
            description="Each stage has a defined owner, turnaround target and escalation path. You receive reporting on all four."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {service.process.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-line bg-paper p-5">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-mint text-[0.72rem] font-bold text-pine">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3.5 text-[0.94rem] font-semibold text-heading">{step.title}</h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-muted">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <SectionHeading
            eyebrow="FAQ"
            title="Service questions, answered."
            description="Still unsure whether this fits your practice? Discuss the work you need, current systems, and practice-side responsibilities before agreeing on scope."
          />
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={service.faqs} />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface2 py-16">
        <div className="shell">
          <SectionHeading
            eyebrow="Related services"
            title="Often paired with this service."
            action={
              <Button asChild variant="secondary">
                <Link href="/services">
                  All services <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {related.map((item, index) => (
              <Reveal key={item.slug} delay={index * 0.05}>
                <Link
                  href={`/services/${item.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-1 hover:border-evergreen/25 hover:shadow-soft"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                    <Icon name={item.icon} className="size-4.5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 text-[0.96rem] font-semibold text-heading">{item.shortTitle}</h3>
                  <p className="mt-1.5 flex-1 text-[0.82rem] leading-relaxed text-muted">{item.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    Learn more <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface2 py-14">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading
              eyebrow="Specialties"
              title="Delivered with specialty-specific rules."
              description="The same service, tuned to how your field gets paid."
            />
            <Button asChild variant="secondary" size="sm">
              <Link href="/specialties">
                All {specialtyGroups.length} specialties <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {specialtyGroups.slice(0, 12).map((specialty) => (
              <Link
                key={specialty.slug}
                href={`/specialties/${specialty.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-[0.78rem] font-medium text-heading transition-colors hover:border-evergreen/30 hover:text-evergreen"
              >
                {specialty.name} <ArrowRight className="size-3" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          serviceNode({
            slug: service.slug,
            name: service.title,
            serviceType: service.shortTitle,
            description: service.summary,
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: service.shortTitle, path: `/services/${service.slug}` },
          ]),
          faqNode(service.faqs, `/services/${service.slug}`),
          webPageNode({
            path: `/services/${service.slug}`,
            name: service.title,
            description: service.summary,
          }),
        ])}
      />

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src={service.image ?? "/images/trupaid-hero-team.jpg"}
              alt={`${service.shortTitle} — TruPaid Billing team working inside a practice's systems`}
              eyebrow="Inside this service"
              icon={service.icon}
              title={`${service.shortTitle} delivered by one accountable team`}
              caption={service.tagline}
              chips={service.idealFor.slice(0, 3)}
              href="/request-billing-review"
              hrefLabel="Request a Billing Review"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title={`Ready to strengthen your ${service.shortTitle.toLowerCase()}?`}
        description="Describe your practice and the workflow you want to discuss. Start with non-identifying summary information; any data review and deliverables are scoped before access is arranged."
      />
    </>
  );
}
