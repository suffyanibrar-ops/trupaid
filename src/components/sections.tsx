import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  MapPin,
  Phone,
  Quote,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Icon, IconBadge } from "@/components/icon";
export { PageHero } from "@/components/hero";
import { Reveal, Stagger, StaggerItem, Counter, SpotlightCard } from "@/components/motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/fields";
import { Button } from "@/components/ui/button";
import {
  company,
  compliance,
  differentiators,
  payers,
  processSteps,
  services,
  stats,
  testimonials,
  trustChips,
  values,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { Photo } from "@/components/photo";

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export { Logo } from "@/components/brand-logo";

/* ------------------------------------------------------------------ */
/* Headings                                                            */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  invert = false,
  className,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  invert?: boolean;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <Reveal>
            <span className={cn("eyebrow", invert && "eyebrow-invert")}>{eyebrow}</span>
          </Reveal>
        ) : null}
        <Reveal delay={0.05}>
          <h2
            className={cn(
              "mt-4 font-display text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.038em] min-[375px]:text-[1.95rem] sm:text-[2.45rem] sm:leading-[1.05] lg:text-[2.8rem]",
              invert ? "text-on-dark" : "text-heading",
            )}
          >
            {title}
          </h2>
        </Reveal>
        {description ? (
          <Reveal delay={0.1}>
            <p
              className={cn(
                "mt-4 max-w-xl text-[0.98rem] leading-[1.65] sm:text-[1.04rem]",
                invert ? "text-on-dark/70" : "text-muted",
              )}
            >
              {description}
            </p>
          </Reveal>
        ) : null}
      </div>
      {action ? <Reveal delay={0.15}>{action}</Reveal> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page hero for inner pages                                           */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

export function StatsBand({ invert = false }: { invert?: boolean }) {
  return (
    <div
      className={cn(
        "grid divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4",
        invert ? "divide-white/10" : "divide-line",
      )}
    >
      {stats.map((stat, index) => (
        <Reveal
          key={stat.label}
          delay={index * 0.06}
          className={cn(
            "px-0 py-6 sm:px-6 sm:py-7 lg:px-7",
            index !== 0 && "sm:border-l",
            invert ? "sm:border-white/10" : "sm:border-line",
          )}
        >
          <p
            className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-accent sm:text-[2.1rem]"
          >
            {stat.value}
          </p>
          <p className={cn("mt-3 text-[0.82rem] font-semibold", invert ? "text-on-dark" : "text-heading")}>{stat.label}</p>
          <p className={cn("mt-1 text-[0.74rem] leading-relaxed", invert ? "text-on-dark/60" : "text-faint")}>{stat.detail}</p>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Payer marquee                                                       */
/* ------------------------------------------------------------------ */

export function PayerMarquee({ label = "Claims filed and followed with" }: { label?: string }) {
  const items = [...payers, ...payers];
  return (
    <div>
      <p className="text-center text-[0.66rem] font-bold uppercase tracking-[0.22em] text-faint">{label}</p>
      <div className="marquee-group marquee-mask mt-4 overflow-hidden">
        <div className="animate-marquee flex w-max items-center gap-2">
          {items.map((payer, index) => (
            <span
              key={`${payer}-${index}`}
              className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-paper/70 px-4 py-2 text-[0.78rem] font-semibold text-heading/70"
            >
              <span className="size-1.5 rounded-full bg-emerald/60" />
              {payer}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export function ServiceGrid({ limit }: { limit?: number }) {
  const list = limit ? services.slice(0, limit) : services;
  return (
    <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((service) => (
        <StaggerItem key={service.slug}>
          <SpotlightCard className="h-full rounded-2xl">
          <Link
            href={`/services/${service.slug}`}
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper p-6 transition-all duration-500 hover:-translate-y-1 hover:border-evergreen/25 hover:shadow-lift"
          >
            <span
              aria-hidden
              className="absolute -right-12 -top-12 size-32 rounded-full bg-mint/0 transition-all duration-500 group-hover:bg-mint/60"
            />
            <div className="relative flex items-start justify-between">
              <IconBadge name={service.icon} size="lg" tone="soft" className="transition-colors group-hover:!bg-evergreen group-hover:!text-on-dark" />
              <ArrowUpRight className="size-4 text-heading/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-evergreen" />
            </div>
            <h3 className="relative mt-5 text-[1.08rem] font-semibold tracking-tight text-heading">{service.shortTitle}</h3>
            <p className="relative mt-2 flex-1 text-[0.86rem] leading-relaxed text-muted">{service.summary}</p>
            <span className="relative mt-4 inline-flex items-center gap-1.5 text-[0.74rem] font-bold uppercase tracking-[0.12em] text-evergreen/80">
              Explore service
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </Link>
          </SpotlightCard>
        </StaggerItem>
      ))}
      {!limit ? (
        <StaggerItem>
          <Link
            href="/request-billing-review"
            className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-transparent gradient-ink p-6 text-on-dark transition-all duration-500 hover:-translate-y-1"
          >
            <div>
              <Badge tone="dark">Not sure where to start?</Badge>
              <h3 className="mt-4 font-display font-semibold text-[1.5rem] leading-tight">Start with a focused review conversation.</h3>
              <p className="mt-2 text-[0.86rem] leading-relaxed text-on-dark/65">
                Share your practice context, then confirm review scope and data requirements before any records are transferred.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-[0.78rem] font-bold uppercase tracking-[0.12em] text-mint">
              Request a Billing Review <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </StaggerItem>
      ) : null}
    </Stagger>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose us                                                       */
/* ------------------------------------------------------------------ */

export function DifferentiatorList() {
  return (
    <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
      {differentiators.map((item, index) => (
        <Reveal key={item.title} delay={index * 0.05}>
          <div className="group border-t border-white/12 pt-5">
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-mint/70">
              <Icon name={item.icon} className="size-4" strokeWidth={1.8} />
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2.5 text-[1rem] font-semibold text-on-dark">{item.title}</h3>
            <p className="mt-1.5 text-[0.86rem] leading-relaxed text-on-dark/65">{item.description}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function ValuesGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {values.map((value, index) => (
        <Reveal key={value.title} delay={index * 0.05}>
          <div className="h-full rounded-2xl border border-line bg-paper/70 p-5 transition-colors hover:border-evergreen/25 hover:bg-paper">
            <span className="grid size-9 place-items-center rounded-lg bg-mint/70 text-pine">
              <Icon name={value.icon} className="size-4" strokeWidth={1.8} />
            </span>
            <h3 className="mt-3.5 text-[0.95rem] font-semibold text-heading">{value.title}</h3>
            <p className="mt-1.5 text-[0.8rem] leading-relaxed text-muted">{value.description}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Process                                                             */
/* ------------------------------------------------------------------ */

export function ProcessTimeline({ dark = false }: { dark?: boolean }) {
  return (
    <div className="relative mt-12 grid gap-4 lg:grid-cols-4">
      <div
        aria-hidden
        className={cn("absolute left-0 right-0 top-[52px] hidden h-px lg:block", dark ? "bg-white/12" : "bg-forest/12")}
      />
      {processSteps.map((step, index) => (
        <Reveal key={step.step} delay={index * 0.08}>
          <div
            className={cn(
              "relative h-full rounded-2xl border p-5 sm:p-6",
              dark ? "border-white/12 bg-white/[0.03]" : "border-line bg-paper shadow-soft",
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-full text-[0.72rem] font-bold",
                  dark ? "bg-mint text-pine" : "bg-evergreen text-paper",
                )}
              >
                {step.step}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em]",
                  dark ? "bg-white/8 text-on-dark/70" : "bg-sage text-pine",
                )}
              >
                {step.duration}
              </span>
            </div>
            <h3 className={cn("mt-4 text-[1.02rem] font-semibold", dark ? "text-on-dark" : "text-heading")}>{step.title}</h3>
            <p className={cn("mt-1.5 text-[0.84rem] leading-relaxed", dark ? "text-on-dark/65" : "text-muted")}>
              {step.description}
            </p>
            <ul className={cn("mt-4 space-y-1.5 text-[0.76rem]", dark ? "text-on-dark/60" : "text-muted")}>
              {step.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-1.5">
                  <Check className={cn("mt-0.5 size-3 shrink-0", dark ? "text-mint" : "text-emerald")} strokeWidth={3} />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export function TestimonialCard({ testimonial }: { testimonial: (typeof testimonials)[number] }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-line bg-paper p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-center justify-between">
        <div className="flex gap-0.5 text-gold">
          {Array.from({ length: testimonial.rating }).map((_, index) => (
            <Star key={index} className="size-3.5" fill="currentColor" strokeWidth={0} />
          ))}
        </div>
        <Quote className="size-5 text-heading/15" />
      </div>
      <blockquote className="mt-4 flex-1 text-[0.92rem] leading-relaxed text-muted">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <span className="grid size-9 place-items-center rounded-full bg-sage text-[0.7rem] font-bold text-pine">
          {testimonial.initials}
        </span>
        <div>
          <p className="text-[0.84rem] font-semibold text-heading">{testimonial.name}</p>
          <p className="text-[0.72rem] text-faint">{testimonial.role}</p>
        </div>
      </figcaption>
      <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-mint/60 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-pine">
        {testimonial.metric}
      </p>
    </figure>
  );
}

export function TestimonialGrid() {
  if (!testimonials.length) return null;
  return (
    <Stagger className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {testimonials.map((testimonial) => (
        <StaggerItem key={testimonial.name + testimonial.role}>
          <TestimonialCard testimonial={testimonial} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/* ------------------------------------------------------------------ */
/* Compliance                                                          */
/* ------------------------------------------------------------------ */

export function ComplianceGrid({ invert = false }: { invert?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {compliance.map((item, index) => (
        <Reveal key={item.title} delay={index * 0.05}>
          <div
            className={cn(
              "h-full rounded-2xl border p-5",
              invert ? "border-white/12 bg-white/[0.04]" : "border-line bg-paper",
            )}
          >
            <div className="flex items-center justify-between">
              <span className={cn("grid size-9 place-items-center rounded-lg", invert ? "bg-mint/15 text-mint" : "bg-mint text-pine")}>
                <Icon name={item.icon} className="size-4" strokeWidth={1.8} />
              </span>
              <ShieldCheck className={cn("size-4", invert ? "text-mint/50" : "text-evergreen/40")} />
            </div>
            <h3 className={cn("mt-3.5 text-[0.92rem] font-semibold", invert ? "text-on-dark" : "text-heading")}>{item.title}</h3>
            <p className={cn("mt-1.5 text-[0.79rem] leading-relaxed", invert ? "text-on-dark/65" : "text-muted")}>
              {item.description}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
      {items.map((item, index) => (
        <AccordionItem key={item.q} value={`item-${index}`}>
          <AccordionTrigger>{item.q}</AccordionTrigger>
          <AccordionContent>{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/* ------------------------------------------------------------------ */
/* CTA band                                                            */
/* ------------------------------------------------------------------ */

export function CtaBand({
  title = "Want a clearer view of your revenue cycle?",
  description = "Start with a conversation about your workflow and priorities. Agree on the review scope, information required and security steps before sharing any patient data.",
  primaryLabel = "Request a Billing Review",
  primaryHref = "/request-billing-review",
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
}) {
  return (
    <section className="relative overflow-hidden mesh-dark py-20 sm:py-24">
      <div aria-hidden className="absolute inset-0 dot-grid opacity-25" />
      <div aria-hidden className="pointer-events-none absolute -left-20 top-0 size-[28rem] rounded-full bg-emerald/20 blur-[100px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 size-[26rem] rounded-full bg-gold/10 blur-[100px]" />
      <div className="shell relative">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <Reveal>
              <span className="eyebrow eyebrow-invert">Let&apos;s talk</span>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-4 max-w-2xl font-display text-[2rem] font-semibold leading-[1.06] tracking-[-0.038em] text-on-dark sm:text-[2.6rem]">
                {title}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-on-dark/65">{description}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" variant="gold">
                  <Link href={primaryHref}>
                    {primaryLabel} <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outlineInvert">
                  <a href={`tel:${company.phoneHref}`}>
                    <Phone className="size-4" /> {company.phone}
                  </a>
                </Button>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.76rem] text-on-dark/65">
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-mint" strokeWidth={3} /> Scope and responsibilities in writing
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-mint" strokeWidth={3} /> BAA before PHI access
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-mint" strokeWidth={3} /> No PHI in public forms
                </span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-6 backdrop-blur">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-mint/70">Talk to a human</p>
              <div className="mt-4 space-y-3">
                <a href={`tel:${company.phoneHref}`} className="group flex items-center gap-3 rounded-xl border border-white/10 p-3 transition-colors hover:border-mint/40">
                  <span className="grid size-9 place-items-center rounded-full bg-mint/15 text-mint">
                    <Phone className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] uppercase tracking-[0.12em] text-on-dark/65">Call us</span>
                    <span className="num block text-[0.92rem] font-semibold text-on-dark">{company.phone}</span>
                  </span>
                </a>
                <a href={`mailto:${company.email}`} className="group flex items-center gap-3 rounded-xl border border-white/10 p-3 transition-colors hover:border-mint/40">
                  <span className="grid size-9 place-items-center rounded-full bg-mint/15 text-mint">
                    <Icon name="Mail" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] uppercase tracking-[0.12em] text-on-dark/65">Email</span>
                    <span className="block text-[0.92rem] font-semibold text-on-dark">{company.email}</span>
                  </span>
                </a>
                <div className="flex items-start gap-3 rounded-xl border border-white/10 p-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                    <MapPin className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] uppercase tracking-[0.12em] text-on-dark/65">Head office</span>
                    <span className="block text-[0.88rem] leading-relaxed text-on-dark/85">
                      {company.address.line1}, {company.address.city}, {company.address.state} {company.address.zip}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Small utility components                                            */
/* ------------------------------------------------------------------ */

export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-3 py-2.5 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <a
          href={`tel:${company.phoneHref}`}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-heading"
        >
          <Phone className="size-4" /> Call
        </a>
        <Link
          href="/request-billing-review"
          className="flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-full bg-evergreen text-sm font-semibold text-paper"
        >
          Request a Billing Review <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

export function TrustRow() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.72rem] font-medium text-muted">
      {trustChips.map((chip) => (
        <span key={chip} className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-emerald" /> {chip}
        </span>
      ))}
    </div>
  );
}
