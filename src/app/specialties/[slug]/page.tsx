import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, AlertCircle, ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { Icon } from "@/components/icon";
import { Photo } from "@/components/photo";
import { Reveal } from "@/components/motion";
import { CtaBand, FaqList, PageHero, SectionHeading } from "@/components/sections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { caseStudies } from "@/lib/company";
import { services } from "@/lib/content";
import { specialtyGroups, getSpecialty } from "@/lib/specialties";
import { specialtyIcon } from "@/lib/specialty-icons";
import { breadcrumbNode, buildMetadata, faqNode, jsonLd, serviceNodeAt, webPageNode } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return specialtyGroups.map((specialty) => ({ slug: specialty.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const specialty = getSpecialty(slug);
  if (!specialty) return { title: "Specialty not found" };
  return buildMetadata({
    title: `${specialty.name} Medical Billing`,
    description: `${specialty.name} medical billing and coding: ${specialty.tagline}`,
    path: `/specialties/${specialty.slug}`,
    image: specialty.image,
    imageAlt: `${specialty.name} billing programme — TruPaid Billing`,
  });
}

export default async function SpecialtyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const specialty = getSpecialty(slug);
  if (!specialty) notFound();

  const relatedServices = specialty.services
    .map((serviceSlug) => services.find((service) => service.slug === serviceSlug))
    .filter((service): service is (typeof services)[number] => Boolean(service));

  const relatedCases = caseStudies.filter((study) => study.specialtySlug === specialty.slug);
  const peers = specialtyGroups.filter((item) => item.slug !== specialty.slug).slice(0, 6);
  const index = specialtyGroups.findIndex((item) => item.slug === specialty.slug);
  const previous = specialtyGroups[(index - 1 + specialtyGroups.length) % specialtyGroups.length];
  const next = specialtyGroups[(index + 1) % specialtyGroups.length];

  return (
    <>
      <a id="enquiry-form" className="sr-only" tabIndex={-1} />
      <PageHero
        eyebrow="Specialty billing"
        title={
          <>
            {specialty.name} <span className="text-evergreen">revenue cycle support.</span>
          </>
        }
        description={`${specialty.tagline} Services and workflows shown here are examples; confirm availability, specialty fit and service scope directly with TruPaid.`}
        breadcrumbs={[
          { label: "Specialties", href: "/specialties" },
          { label: specialty.name, href: `/specialties/${specialty.slug}` },
        ]}
        actions={
          <>
            <Button asChild size="lg">
              <Link href={`/request-billing-review?specialty=${encodeURIComponent(specialty.slug)}`}>
                Request a Billing Review <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">Speak with a specialist</Link>
            </Button>
          </>
        }
        aside={
          <div className="glass-strong overflow-hidden rounded-2xl">
            <Photo
              src={specialty.image}
              alt={`Illustrative healthcare image related to ${specialty.name}`}
              className="h-40 w-full object-cover object-center"
              loading="eager"
            />
            <div className="glass p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-evergreen text-paper">
                  <Icon name={specialtyIcon(specialty.slug)} className="size-4.5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">Review focus</p>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-heading">{specialty.challenges[0]}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge>Coding workflow</Badge>
                <Badge>Denial management</Badge>
                <Badge>Credentialing</Badge>
              </div>
              <Link
                href="/locations"
                className="mt-4 inline-flex items-center gap-1.5 text-[0.74rem] font-semibold text-evergreen"
              >
                Providers across the United States <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </div>
        }
      />

      <section className="section-air">
        <div className="shell grid gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-line bg-paper p-6 shadow-soft">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-clay">
                <AlertCircle className="size-3.5" /> Common revenue leaks
              </p>
              <ul className="mt-4 space-y-3.5">
                {specialty.challenges.map((challenge) => (
                  <li key={challenge} className="flex items-start gap-2.5 text-[0.9rem] leading-relaxed text-muted">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-clay/10 text-clay">
                      <AlertCircle className="size-3" />
                    </span>
                    {challenge}
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl bg-sage/70 p-3 text-[0.8rem] leading-relaxed text-muted">
                {specialty.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/roi-calculator"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.74rem] font-semibold text-heading/75 transition-colors hover:border-evergreen/40 hover:text-evergreen"
                >
                  Model the impact <ArrowUpRight className="size-3" />
                </Link>
                <Link
                  href="/case-studies"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.74rem] font-semibold text-heading/75 transition-colors hover:border-evergreen/40 hover:text-evergreen"
                >
                  See client results <ArrowUpRight className="size-3" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="h-full rounded-2xl border border-transparent mesh-dark p-6 text-on-dark">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-mint/80">
                <ShieldCheck className="size-3.5" /> Our approach
              </p>
              <ul className="mt-4 space-y-4">
                {specialty.approach.map((approach, stepIndex) => (
                  <li key={approach} className="flex items-start gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-mint text-[0.62rem] font-bold text-pine">
                      {stepIndex + 1}
                    </span>
                    <span className="text-[0.9rem] leading-relaxed text-on-dark/80">{approach}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-white/12 pt-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-on-dark/65">
                  Engagement fit
                </p>
                <ul className="mt-2 space-y-1.5 text-[0.82rem] text-on-dark/70">
                  {[
                    "Work queues and ownership defined in scope",
                    "Payer requirements checked against available guidance",
                    "Review cadence agreed with the practice",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-3.5 text-mint" strokeWidth={3} /> {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/how-it-works"
                  className="mt-4 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-mint"
                >
                  See how onboarding works <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {specialty.billingWorkflow ? <section className="border-y border-line bg-surface2 py-14 sm:py-16">
        <div className="shell max-w-4xl">
          <SectionHeading eyebrow="Billing workflow" title={`${specialty.name}: documentation and claim review`} />
          <p className="mt-5 text-[0.96rem] leading-relaxed text-muted">{specialty.billingWorkflow}</p>
          <p className="mt-4 rounded-xl border border-line bg-paper p-4 text-[0.82rem] leading-relaxed text-muted">
            Coverage, coding edits and authorization rules vary by plan and change over time. Confirm current payer guidance and the practice’s contract for each service; this overview is operational context, not coding or reimbursement advice.
          </p>
        </div>
      </section> : null}

      <section className="section-air border-y border-line mesh-soft">
        <div className="shell">
          <SectionHeading
            eyebrow="Services for your practice"
            title={`The support behind ${specialty.name.toLowerCase()}.`}
            description="A practice may ask about one service or a broader combination. Availability, dependencies and the included work should be confirmed for its needs."
            action={
              <Button asChild variant="secondary">
                <Link href="/services">
                  All services <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {relatedServices.map((service, serviceIndex) => (
              <Reveal key={service.slug} delay={serviceIndex * 0.05}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                    <Icon name={service.icon} className="size-4" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-3 text-[0.94rem] font-semibold text-heading">{service.shortTitle}</h3>
                  <p className="mt-1 flex-1 text-[0.8rem] leading-relaxed text-muted">{service.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    Explore <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          {relatedCases.length ? (
            <div className="mt-6">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-faint">
                Results in this specialty
              </p>
              <div className="mt-3 grid gap-3">
                {relatedCases.map((study) => (
                  <Link
                    key={study.slug}
                    href={`/case-studies#${study.slug}`}
                    className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-evergreen/30"
                  >
                    <div className="min-w-[220px] flex-1">
                      <p className="text-[0.94rem] font-semibold text-heading group-hover:text-evergreen">
                        {study.title}
                      </p>
                      <p className="mt-1 text-[0.78rem] text-faint">{study.duration}</p>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-1">
                      {study.results.slice(0, 2).map((result) => (
                        <div key={result.label}>
                          <p className="num font-display text-[1.05rem] font-semibold text-evergreen">{result.value}</p>
                          <p className="text-[0.64rem] uppercase tracking-[0.08em] text-faint">{result.label}</p>
                        </div>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Specialty FAQ"
              title={`${specialty.name} billing questions.`}
              description="Answers specific to how this specialty gets paid. For general onboarding questions, see the main FAQ."
            />
            <Reveal delay={0.05}>
              <Button asChild size="sm" variant="secondary" className="mt-5">
                <Link href="/faq">
                  Provider &amp; patient FAQ <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </Reveal>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
            <FaqList items={specialty.faqs} />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface2 py-14">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeading eyebrow="Other specialties" title="Explore another specialty program." />
            <Button asChild variant="secondary" size="sm">
              <Link href="/specialties">
                All {specialtyGroups.length} specialties <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {peers.map((item) => (
              <Link
                key={item.slug}
                href={`/specialties/${item.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-[0.82rem] font-medium text-heading transition-colors hover:border-evergreen/30 hover:text-evergreen"
              >
                {item.name} <ArrowRight className="size-3" />
              </Link>
            ))}
          </div>

          <nav aria-label="Specialty pagination" className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-[0.82rem]">
            <Link href={`/specialties/${previous.slug}`} className="link-underline">
              ← {previous.name}
            </Link>
            <Link href={`/specialties/${next.slug}`} className="link-underline">
              {next.name} →
            </Link>
          </nav>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          serviceNodeAt({
            path: `/specialties/${specialty.slug}`,
            name: `${specialty.name} medical billing`,
            serviceType: "Medical billing and revenue cycle management",
            description: specialty.description,
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Specialties", path: "/specialties" },
            { name: specialty.name, path: `/specialties/${specialty.slug}` },
          ]),
          faqNode(specialty.faqs, `/specialties/${specialty.slug}`),
          webPageNode({
            path: `/specialties/${specialty.slug}`,
            name: `${specialty.name} medical billing`,
            description: specialty.description,
          }),
        ])}
      />

      <CtaBand
        title={`See what ${specialty.name.toLowerCase()} billing should look like.`}
        description="Tell us your specialty and the revenue-cycle question you want to investigate. Start with summary-level context only; scope, secure information handling, and any review outputs are agreed first."
      />
    </>
  );
}
