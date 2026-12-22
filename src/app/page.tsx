import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Phone, ShieldCheck } from "lucide-react";
import { RoiCalculator } from "@/components/forms";
import { HomeHero } from "@/components/hero";
import { Icon } from "@/components/icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/photo";
import {
  CtaBand,
  FaqList,
  PayerMarquee,
  SectionHeading,
} from "@/components/sections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/fields";
import { RevenueDashboard, VerifiedKpiStrip } from "@/components/dashboard";
import { ServiceExplorer } from "@/components/service-explorer";
import { RevenueWorkflow } from "@/components/workflow";
import { RcmStory } from "@/components/rcm-story";
import { WorkflowComparison } from "@/components/interactive";
import { getPublishedArticles } from "@/lib/articles";
import { resultsFramework } from "@/lib/company";
import { differentiators, services as allServices } from "@/lib/content";
import { company, images, providerFaqs, specialtyGroups } from "@/lib/content";
import { specialtyIcon } from "@/lib/specialty-icons";
import { formatDate } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";
import { ImageBand } from "@/components/image-band";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Medical Billing & RCM Company | TruPaid Billing",
  description:
    "TruPaid Billing supports US healthcare practices with medical billing and revenue cycle workflows, including coding support, denial management, credentialing, and A/R follow-up. Explore services and request a scoped conversation.",
  path: "/",
});

/** Process facts only — no performance statistics are published. */
const performance = [
  { value: "48–72h", label: "typical onboarding start" },
  { value: "U.S.", label: "service coverage" },
  { value: "Your EHR", label: "compatibility confirmed first" },
];

export default async function HomePage() {
  const posts = await getPublishedArticles();

  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <HomeHero />

      <div className="border-b border-line bg-cream py-6">
        <div className="shell">
          <PayerMarquee />
        </div>
      </div>

      {/* Revenue dashboard (illustrative sample) ------------------------ */}
      <section className="relative border-b border-line bg-cream py-16 sm:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="Revenue cycle overview"
            title={
              <>
                The numbers a practice should see <span className="text-evergreen">every month.</span>
              </>
            }
            description="An illustrative view of collections, claim status, A/R ageing, and denial reasons. The graphic is a sample interface, not a representation of a live TruPaid client dashboard or a promised reporting feature."
            action={
              <Button asChild variant="secondary">
                <Link href="/case-studies">
                  How we measure <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10">
            <Reveal>
              <RevenueDashboard />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Who we are ---------------------------------------------------- */}
      <section className="section-air relative">
        <div className="shell grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <figure className="image-frame relative">
              <Photo
                src="/images/trupaid-revenue-team.jpg"
                alt="Illustrative healthcare team at a modern clinic; not identified as TruPaid staff"
                className="h-[300px] w-full object-cover sm:h-[430px] lg:h-[500px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <figcaption className="glass glass-strong absolute inset-x-5 bottom-5 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-faint">
                      Partnered practices
                    </p>
                    <p className="mt-1 text-[0.9rem] font-semibold text-heading">Revenue that behaves predictably</p>
                  </div>
                  <div className="text-right">
                    <p className="num text-[1.35rem] font-semibold leading-none text-evergreen">50</p>
                    <p className="mt-1 text-[0.58rem] uppercase tracking-[0.1em] text-faint">states served</p>
                  </div>
                </div>
              </figcaption>
            </figure>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="Who we are"
              title={
                <>
                  A revenue cycle team that works like{" "}
                  <span className="text-evergreen">part of your practice.</span>
                </>
              }
              description="TruPaid Billing helps providers across the United States get paid accurately and on time — with a named billing lead, a named billing lead and reporting you can read."
            />
            <Reveal delay={0.05}>
              <ul className="mt-6 space-y-3">
                {[
                  { title: "One named billing lead", text: "A billing lead, coder and A/R specialist own your account." },
                  { title: "We work inside your EHR", text: "No rip-and-replace. Your systems, payers and data stay yours." },
                  { title: "Findings before commitment", text: "Every engagement starts with a review of your claims and A/R." },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-mint text-pine">
                      <Check className="size-2.5" strokeWidth={4} />
                    </span>
                    <span className="text-[0.88rem] leading-snug text-muted">
                      <span className="font-semibold text-heading">{item.title}.</span> {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild variant="secondary">
                  <Link href="/why-trupaid">
                    Why practices choose us <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <a href={`tel:${company.phoneHref}`} className="link-underline text-[0.85rem]">
                  <Phone className="size-3.5" /> {company.phone}
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        {/* verified facts (documented, not performance claims) */}
        <div className="shell mt-14">
          <VerifiedKpiStrip />
        </div>
      </section>

      {/* Services ------------------------------------------------------ */}
      <section className="relative border-y border-line mesh-soft py-20 sm:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Services"
            title={
              <>
                Eleven services. <span className="text-evergreen">One accountable team.</span>
              </>
            }
            description="Choose one service or hand us the whole cycle. Pick a service to see what it covers and where it leads."
            action={
              <Button asChild variant="secondary">
                <Link href="/services">
                  All services <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10">
            <Reveal>
              <ServiceExplorer
                services={allServices.slice(0, 6).map((service) => ({
                  slug: service.slug,
                  name: service.shortTitle,
                  icon: service.icon,
                  summary: service.summary,
                  points: service.benefits.slice(0, 3),
                  keyword: service.primaryKeyword ?? service.tagline,
                }))}
              />
            </Reveal>
          </div>
          <Reveal delay={0.05}>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.82rem] text-muted">
                Also included: patient helpdesk, payer contract review, coding audits and old A/R recovery.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/services" className="link-underline text-[0.82rem]">
                  Service directory <ArrowRight className="size-3.5" />
                </Link>
                <Link href="/pricing" className="link-underline text-[0.82rem]">
                  Pricing <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why TruPaid --------------------------------------------------- */}
      <section className="section-air relative overflow-hidden mesh-dark text-on-dark">
        <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
        <div aria-hidden className="pointer-events-none absolute -left-24 top-1/4 size-[26rem] rounded-full bg-emerald/20 blur-[100px]" />
        <div className="shell relative">
          <SectionHeading
            eyebrow="Why choose TruPaid"
            title={
              <span className="text-on-dark">
                Streamlined billing, <span className="text-mint">without the black box.</span>
              </span>
            }
            description="You should never have to wonder where a claim stands. Six reasons practices stay."
            invert
            action={
              <Button asChild variant="gold" size="lg">
                <Link href="/request-billing-review">
                  Request a Billing Review <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {differentiators.map((item, index) => (
              <Reveal key={item.title} delay={(index % 3) * 0.05}>
                <div className="flex h-full gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-5 transition-colors hover:border-mint/30">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint/15 text-mint">
                    <Icon name={item.icon} className="size-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[0.94rem] font-semibold leading-snug text-on-dark">{item.title}</h3>
                    <p className="mt-1 text-[0.82rem] leading-relaxed text-on-dark/65">{item.short}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/why-trupaid" className="link-underline text-[0.84rem] text-mint">
                Why practices choose us <ArrowRight className="size-3.5" />
              </Link>
              <span className="text-on-dark/20">|</span>
              <Link href="/case-studies" className="link-underline text-[0.84rem] text-mint">
                How we measure results <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Revenue cycle workflow ---------------------------------------- */}
      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Inside the revenue cycle"
            title="Eight stages. Every one has an owner."
            description="Select a stage to see who owns it and what happens. Stalled claims become visible before they turn into aged A/R."
            action={
              <Button asChild variant="secondary">
                <Link href="/how-it-works">
                  Full process <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10">
            <Reveal>
              <RevenueWorkflow />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-air border-y border-line bg-cream/70">
        <div className="shell">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">A clearer way to work</span>
              <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.035em] text-heading sm:text-[2.7rem]">
                From scattered handoffs to a workflow with clear owners.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[0.94rem] leading-relaxed text-muted">
                A visual of the change practices often want: less guesswork between steps, more visibility into who is doing what next.
              </p>
            </div>
          </Reveal>
          <div className="mt-9 grid gap-4 md:grid-cols-2 md:gap-5">
            {[
              {
                label: "Before",
                subtitle: "Disconnected handoffs",
                image: "/images/workflow-before.jpg",
                alt: "Illustrative scene of a billing coordinator organizing paperwork at a desk.",
                tone: "border-line bg-paper",
                badge: "bg-slate-100 text-slate-700",
              },
              {
                label: "After",
                subtitle: "Shared view, clear ownership",
                image: "/images/workflow-after.jpg",
                alt: "Illustrative scene of two billing professionals reviewing an organized workflow together.",
                tone: "border-evergreen/25 bg-paper shadow-soft",
                badge: "bg-mint text-pine",
              },
            ].map((panel, index) => (
              <Reveal key={panel.label} delay={index * 0.08}>
                <figure className={`h-full overflow-hidden rounded-[1.5rem] border ${panel.tone}`}>
                  <div className="relative overflow-hidden">
                    <Photo
                      src={panel.image}
                      alt={panel.alt}
                      className="aspect-[1.5/1] w-full object-cover transition-transform duration-700 hover:scale-[1.025]"
                      loading="lazy"
                    />
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] ${panel.badge}`}>
                      {panel.label}
                    </span>
                  </div>
                  <figcaption className="flex flex-wrap items-center justify-between gap-2 p-4 sm:px-5 sm:py-4">
                    <span className="text-[0.95rem] font-semibold text-heading">{panel.subtitle}</span>
                    <span className="text-[0.72rem] text-faint">Illustrative workflow scene</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-center text-[0.72rem] text-faint">
            Illustrative scenes only—not TruPaid client photos or a claim of measured client outcomes.
          </p>
          <div className="mt-6 text-center">
            <Button asChild variant="secondary">
              <Link href="/how-it-works">Explore the full process <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <RcmStory />

      <section className="section-air">
        <div className="shell">
          <WorkflowComparison />
        </div>
      </section>

      {/* Specialties --------------------------------------------------- */}
      <section className="border-y border-line mesh-soft py-20 sm:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Specialties"
            title={`Deep context across ${specialtyGroups.length} specialty programs.`}
            description="Payer rules, code sets and documentation expectations differ by specialty. Your team is assigned with that context from day one."
            action={
              <Button asChild variant="secondary">
                <Link href="/specialties">
                  All {specialtyGroups.length} specialties <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <Stagger className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {specialtyGroups.slice(0, 8).map((specialty) => (
              <StaggerItem key={specialty.slug}>
                <Link
                  href={`/specialties/${specialty.slug}`}
                  className="group flex h-full items-start gap-3 rounded-xl border border-line bg-paper p-4 transition-all hover:-translate-y-0.5 hover:border-evergreen/30 hover:shadow-soft"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint/60 text-pine transition-colors group-hover:bg-evergreen group-hover:text-paper">
                    <Icon name={specialtyIcon(specialty.slug)} className="size-4" strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className="block text-[0.88rem] font-semibold leading-snug text-heading">
                      {specialty.name}
                    </span>
                    <span className="mt-1 block text-[0.72rem] leading-snug text-faint">
                      {specialty.tagline}
                    </span>
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.05}>
            <p className="mt-5 text-[0.82rem] text-muted">
              Also supporting urgent care, GI, neurology, OB/GYN, ophthalmology, ENT, urology, endocrinology,
              oncology, pulmonology, general surgery and telehealth.{" "}
              <Link href="/specialties" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                See every specialty →
              </Link>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Reporting & results ------------------------------------------- */}
      <section className="section-air">
        <div className="shell">
          <SectionHeading
            eyebrow="Reporting & results"
            title="How we prove it worked."
            description="We do not publish client statistics until they are verified. What we can show you is the method — applied to your own numbers."
            action={
              <Button asChild variant="secondary">
                <Link href="/case-studies">
                  How we measure <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {resultsFramework.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-line bg-paper p-6">
                  <span className="grid size-10 place-items-center rounded-xl bg-mint/60 text-pine">
                    <Icon name={item.icon} className="size-4.5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 text-[1rem] font-semibold text-heading">{item.title}</h3>
                  <p className="mt-2 flex-1 text-[0.85rem] leading-relaxed text-muted">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator ---------------------------------------------------- */}
      <section id="calculator" className="scroll-mt-24 border-y border-line mesh-soft py-20 sm:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Free tool"
            title={
              <>
                Find the leak. <span className="text-evergreen">Then fix it.</span>
              </>
            }
            description="Three numbers you already have. Move the sliders to see what preventable denial and slow A/R may be costing you."
            align="center"
          />
          <div className="mt-10">
            <RoiCalculator />
          </div>
          <p className="mt-5 text-center text-[0.78rem] text-faint">
            Read the assumptions behind each figure on the{" "}
            <Link href="/roi-calculator" className="font-semibold text-evergreen underline-offset-2 hover:underline">
              calculator page
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Insights ------------------------------------------------------ */}
      <section className="border-t border-line bg-surface2 py-20 sm:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Insights & blog"
            title="Revenue cycle knowledge, shared openly."
            description="Practical playbooks from the team working claims every day — denial prevention, A/R benchmarks, credentialing timelines and coding guidance."
            action={
              <Button asChild variant="secondary">
                <Link href="/blog">
                  All insights <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {posts.slice(0, 3).map((post, index) => (
              <Reveal key={post.slug} delay={index * 0.06}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="relative h-44 overflow-hidden">
                    <Photo
                      src={post.image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-pine">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-faint">
                      {formatDate(post.date)} · {post.readTime}
                    </p>
                    <h3 className="mt-2 text-[1rem] font-semibold leading-snug text-heading group-hover:text-evergreen">
                      {post.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[0.82rem] leading-relaxed text-muted">{post.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                      Read article <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ---------------------------------------------------------- */}
      <section className="section-air">
        <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="FAQ"
              title="Straight answers before you commit."
              description="The questions practice owners and managers ask most. Need something specific? Send a non-identifying question to our team."
            />
            <Reveal delay={0.1}>
              <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="mint">Scope agreed in writing</Badge>
                  <Badge tone="mint">Practice-side roles clarified</Badge>
                  <Badge tone="mint">No PHI in marketing forms</Badge>
                </div>
                <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
                  Start with your specialty, system names, and the workflow you want to improve. Do not send patient information through this public form; any data review is scoped and secured first.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href="/contact">
                      Talk to a specialist <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link href="/pricing">See pricing</Link>
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal>
            <div className="rounded-2xl border border-line bg-paper px-6 py-2 shadow-soft">
              <FaqList items={providerFaqs.slice(0, 5)} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 px-1 text-[0.8rem] text-muted">
              <Link href="/faq" className="link-underline">
                All provider &amp; patient FAQs <ArrowRight className="size-3.5" />
              </Link>
              <span className="text-heading/20">|</span>
              <Link href="/security" className="link-underline">
                Security questions <ArrowRight className="size-3.5" />
              </Link>
              <span className="text-heading/20">|</span>
              <span>
                Patient needing bill help?{" "}
                <Link href="/patient-helpdesk" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                  Visit the helpdesk
                </Link>
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-4">
        <div className="shell">
          <Reveal>
            <ImageBand
              src="/images/trupaid-revenue-team.jpg"
              alt="TruPaid revenue cycle team working through claim documents together"
              eyebrow="Getting started"
              icon="Handshake"
              title="Every engagement starts with a look at your own numbers"
              caption="Start with a non-identifying conversation about your practice, systems, and revenue-cycle priorities. Any review scope and deliverables are agreed before information is shared."
              chips={["BAA before PHI access", "Scope agreed first", "No PHI in public forms"]}
              href="/how-it-works"
              hrefLabel="See the process"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
