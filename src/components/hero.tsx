"use client";

import { motion, useReducedMotion as useFramerReduced, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { Icon } from "@/components/icon";
import { LiveActivityFeed } from "@/components/live";
import { Counter, Magnetic, Reveal, SplitHeading, TypewriterLine } from "@/components/motion";
import { MiniTrend } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/content";
import { cn } from "@/lib/utils";
import { AmbientField } from "@/components/ambient-field";
import { Photo } from "@/components/photo";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Shared decorative background                                        */
/* ------------------------------------------------------------------ */

function HeroBackdrop({ dark = false }: { dark?: boolean }) {
  return (
    <>
      <div aria-hidden className={cn("aurora", dark && "opacity-70")} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(12,64,49,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(12,64,49,0.055) 1px, transparent 1px)",
          backgroundSize: "76px 76px",
          maskImage: "radial-gradient(ellipse at 28% 0%, #000 18%, transparent 68%)",
          WebkitMaskImage: "radial-gradient(ellipse at 28% 0%, #000 18%, transparent 68%)",
        }}
      />
    </>
  );
}

function LiveBadge({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.66rem] font-semibold",
        dark
          ? "border-white/15 bg-white/[0.06] text-on-dark/75"
          : "border-line bg-paper/85 text-heading/70 shadow-[0_1px_2px_rgba(6,25,20,0.04)] backdrop-blur",
      )}
    >
      <span className="live-dot" />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Homepage hero                                                       */
/* ------------------------------------------------------------------ */

export function HomeHero() {
  const osReduced = useFramerReduced();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "9%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.04]);

  return (
    <section ref={ref} className="relative overflow-hidden mesh-hero">
      <AmbientField className="opacity-60" />

      <div className="shell relative pb-8 pt-8 sm:pb-12 sm:pt-14 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          {/* copy */}
          <div>
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <LiveBadge label="Medical billing & RCM · across the United States" />
            </motion.div>

            <h1 className="mt-6 font-display text-[2rem] font-semibold leading-[1.04] tracking-[-0.04em] text-heading min-[375px]:mt-7 min-[375px]:text-[2.2rem] sm:text-[3.1rem] md:text-[3.4rem] lg:text-[4rem]">
              <SplitHeading text="Medical billing that" />
              <br />
              <SplitHeading text="protects every dollar" accentWords={["dollar"]} delay={0.18} />
              <br />
              <SplitHeading text="you earn." accentWords={["earn."]} delay={0.34} />
            </h1>

            <motion.p
              initial={reduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
              className="mt-6 max-w-[30rem] text-[1rem] leading-[1.7] text-muted sm:text-[1.06rem]"
            >
              Billing and coding workflows are scoped around your existing systems, with documented
              responsibilities, follow-up steps and reporting agreed before work begins.
            </motion.p>

            <motion.p
              initial={reduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.62, ease: EASE }}
              className="mt-3 min-h-6 text-[0.83rem] font-semibold tracking-wide text-evergreen"
            >
              <TypewriterLine />
            </motion.p>

            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6, ease: EASE }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Magnetic>
                <Button asChild size="lg">
                  <Link href="/request-billing-review">
                    Request a Billing Review <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </Button>
              </Magnetic>
              <Button asChild size="lg" variant="secondary">
                <a href={`tel:${company.phoneHref}`}>
                  <Phone className="size-4" /> {company.phone}
                </a>
              </Button>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-evergreen underline-offset-4 transition-colors hover:bg-mint/50 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-2"
              >
                Explore services <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </motion.div>

            <p className="mt-3 text-[0.76rem] leading-relaxed text-muted">
              No patient or claim details needed to start. We agree scope and secure next steps together.
            </p>

            <motion.div
              initial={reduced ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.72 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.78rem] text-muted"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald" /> BAA before any PHI access
              </span>
              <span className="hidden h-3 w-px bg-forest/15 sm:block" />
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald" strokeWidth={3} /> Start timing and milestones are agreed after scope and access needs are reviewed
              </span>
              <span className="hidden h-3 w-px bg-forest/15 sm:block" />
              <Link href="/pricing" className="flex items-center gap-1.5 underline-offset-4 hover:underline">
                <ArrowRight className="size-3.5 text-emerald" /> Review scope and terms before you decide
              </Link>
            </motion.div>
          </div>

          {/* media */}
          <motion.div
            style={{ y: mediaY, scale: mediaScale }}
            initial={reduced ? undefined : { opacity: 0, y: 26, clipPath: "circle(0% at 52% 46%)" }}
            animate={{ opacity: 1, y: 0, clipPath: "circle(150% at 52% 46%)" }}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            className="relative mx-auto w-full max-w-[490px]"
          >
            <div className="relative overflow-hidden rounded-[1.8rem] border border-line bg-forest shadow-lift">
              <Photo
                src="/images/trupaid-hero-team.jpg"
                alt="Illustrative healthcare team reviewing practice revenue data together"
                className="h-[270px] w-full object-cover object-[center_30%] sm:h-[400px] lg:h-[440px]"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />

              <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-ink/65 px-3 py-1.5 text-[0.68rem] font-semibold text-white backdrop-blur sm:hidden">Illustrative sample dashboard</span>
              <div className="glass glass-strong absolute inset-x-4 bottom-4 hidden rounded-2xl p-4 sm:block">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-faint">
                      Illustrative dashboard
                    </p>
                    <p className="num mt-1 text-[1.65rem] font-semibold leading-none tracking-tight text-heading">
                      <Counter value={182430} prefix="$" />
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-1 text-[0.6rem] font-bold text-pine">
                    <ArrowUpRight className="size-3" /> 12.4%
                  </span>
                </div>
                <div className="mt-2.5">
                  <MiniTrend
                    values={[98, 104, 102, 116, 120, 128, 126, 136, 142, 150, 156, 164]}
                    ariaLabel="Illustrative sample: posted payments trending upward over twelve months. Sample data, not actual TruPaid performance."
                  />
                </div>
                <dl className="mt-2 grid grid-cols-3 gap-2 border-t border-line pt-2.5">
                  {[
                    { label: "Claims", value: "1,842" },
                    { label: "Collected", value: "$164k" },
                    { label: "Denied", value: "3.1%" },
                  ].map((item) => (
                    <div key={item.label}>
                      <dt className="text-[0.52rem] font-bold uppercase tracking-[0.1em] text-faint">
                        {item.label}
                      </dt>
                      <dd className="num mt-0.5 text-[0.82rem] font-semibold text-heading">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

          </motion.div>
        </div>

      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Inner-page hero                                                     */
/* ------------------------------------------------------------------ */

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs = [],
  actions,
  aside,
  tone = "light",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: React.ReactNode;
  breadcrumbs?: { label: string; href: string }[];
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const osReduced = useFramerReduced();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  return (
    <section className={cn("relative overflow-hidden", dark ? "mesh-dark text-on-dark" : "mesh-hero")}>
      {dark ? (
        <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
      ) : (
        <HeroBackdrop />
      )}
      <div className="shell relative pb-14 pt-8 sm:pb-20 sm:pt-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[0.72rem] font-medium">
          <Link
            href="/"
            className={cn("transition-colors", dark ? "text-on-dark/65 hover:text-mint" : "text-faint hover:text-evergreen")}
          >
            Home
          </Link>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.href} className="flex items-center gap-1.5">
              <ChevronRight className={cn("size-3", dark ? "text-on-dark/30" : "text-heading/30")} />
              <Link
                href={crumb.href}
                className={cn(dark ? "text-on-dark/65 hover:text-mint" : "text-faint hover:text-evergreen")}
              >
                {crumb.label}
              </Link>
            </span>
          ))}
        </nav>

        <div className={cn("mt-6 grid gap-9", aside ? "lg:grid-cols-[1.08fr_0.92fr] lg:items-center" : "")}>
          <div className={cn(!aside && "max-w-3xl")}>
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className={cn("eyebrow", dark && "eyebrow-invert")}>{eyebrow}</span>
            </motion.div>

            <motion.h1
              initial={reduced ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
              className={cn(
                "mt-4 font-display text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.041em] min-[375px]:text-[2.1rem] sm:text-[2.75rem] sm:leading-[1.04] lg:text-[3.2rem]",
                dark ? "text-on-dark" : "text-heading",
              )}
            >
              {title}
            </motion.h1>

            <motion.p
              initial={reduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
              className={cn(
                "mt-4 max-w-xl text-[0.98rem] leading-relaxed sm:text-[1.04rem]",
                dark ? "text-on-dark/70" : "text-muted",
              )}
            >
              {description}
            </motion.p>

            {actions ? (
              <motion.div
                initial={reduced ? undefined : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.22, ease: EASE }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                {actions}
              </motion.div>
            ) : null}

            <motion.div
              initial={reduced ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-6 flex items-center gap-3"
            >
              <LiveBadge label="US-based team · serving across the United States" dark={dark} />
            </motion.div>
          </div>

          {aside ? (
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease: EASE }}
              className="hero-aside relative"
            >
              {aside}
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Homepage secondary "live" band                                      */
/* ------------------------------------------------------------------ */

export function LiveProofBand() {
  return (
    <section className="border-y border-line bg-surface2 py-6">
      <div className="shell flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-paper text-evergreen shadow-soft">
            <Icon name="Activity" className="size-4" />
          </span>
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-faint">
              Happening in the revenue desk right now
            </p>
            <p className="text-[0.82rem] text-muted">
              Streaming activity from live client work — no refresh required.
            </p>
          </div>
        </div>
        <div className="w-full sm:max-w-sm">
          <LiveActivityFeed heading={null} limit={1} className="py-2.5" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Hero side panel used across service pages                           */
/* ------------------------------------------------------------------ */

export function HeroPanel({
  icon = "ReceiptText",
  label,
  title,
  rows,
  chips,
}: {
  icon?: string;
  label: string;
  title: string;
  rows: { label: string; value: string }[];
  chips?: string[];
}) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-evergreen text-paper">
            <Icon name={icon} className="size-5" strokeWidth={1.8} />
          </span>
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">{label}</p>
            <p className="text-[0.88rem] font-semibold text-heading">{title}</p>
          </div>
        </div>
        <span className="live-dot" />
      </div>
      <div className="mt-4 space-y-2.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 last:pb-0"
          >
            <span className="text-[0.76rem] text-faint">{row.label}</span>
            <span className="num text-[0.84rem] font-semibold text-heading">{row.value}</span>
          </div>
        ))}
      </div>
      {chips?.length ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-mint/60 px-2.5 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.06em] text-pine"
            >
              {chip}
            </span>
          ))}
        </div>
      ) : null}
      <Link
        href="/request-billing-review"
        className="mt-4 inline-flex items-center gap-1.5 text-[0.76rem] font-bold text-evergreen"
      >
        Request a Billing Review <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

