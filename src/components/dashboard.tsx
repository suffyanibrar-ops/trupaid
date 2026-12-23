"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, CircleDot } from "lucide-react";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

/**
 * Illustrative revenue dashboard.
 *
 * DATA INTEGRITY: every number in this file is an *illustrative sample*. TruPaid
 * does not publish operational statistics it cannot verify, so the sample is
 * labelled in the panel header, in each chart's accessible name, and in a
 * visible footnote. Do not replace these values with "client results" unless the
 * figures, the measurement period and the method are approved (docs/BUSINESS-FACTS.md).
 *
 * Charts are hand-built SVG (no charting dependency): they resize via viewBox,
 * animate only transform/opacity/pathLength, and are bypassed under reduced motion.
 */

export const ILLUSTRATIVE_LABEL =
  "Illustrative example — not actual TruPaid performance data";

const EASE = [0.22, 1, 0.36, 1] as const;

function useCalmMotion() {
  const prefReduced = useReducedMotionPref();
  const [osReduced, setOsReduced] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setOsReduced(media.matches);
    read();
    media.addEventListener("change", read);
    return () => media.removeEventListener("change", read);
  }, []);

  return osReduced || prefReduced;
}

/* ------------------------------------------------------------------ */
/* Path helpers                                                        */
/* ------------------------------------------------------------------ */

/** Cardinal-spline smoothing → a soft, readable line instead of a jagged one. */
function smoothPath(values: number[], width: number, height: number, top = 8, bottom = 6): string {
  const max = Math.max(...values);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const innerH = height - top - bottom;
  const points = values.map((value, index) => ({
    x: values.length === 1 ? width / 2 : (index / (values.length - 1)) * width,
    y: top + innerH - ((value - min) / span) * innerH,
  }));

  if (points.length < 2) return "";

  let d = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

/* ------------------------------------------------------------------ */
/* Charts                                                              */
/* ------------------------------------------------------------------ */

/**
 * A single-series area chart: one smooth line, one soft gradient fill, a hairline
 * baseline, four month labels and a hover read-out. No grid clutter.
 */
export function AreaChart({
  values,
  labels,
  ariaLabel,
  height = 168,
}: {
  values: number[];
  labels: string[];
  ariaLabel: string;
  height?: number;
}) {
  const reduced = useCalmMotion();
  const [active, setActive] = React.useState<number | null>(null);
  const width = 560;
  const line = smoothPath(values, width, height);
  const area = `${line} L${width},${height} L0,${height} Z`;

  const max = Math.max(...values);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const pointX = (index: number) => (values.length === 1 ? width / 2 : (index / (values.length - 1)) * width);
  const pointY = (value: number) => 8 + (height - 8 - 6) - ((value - min) / span) * (height - 8 - 6);

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        className="h-auto w-full"
      >
        <title>{ariaLabel}</title>
        <defs>
          <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--c-evergreen)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--c-evergreen)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <line x1="0" y1={height - 0.5} x2={width} y2={height - 0.5} stroke="var(--c-line)" strokeWidth="1" />

        <motion.path
          d={area}
          fill="url(#area-fill)"
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="var(--c-evergreen)"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 1.1, ease: EASE }}
        />

        {active !== null ? (
          <g>
            <line
              x1={pointX(active)}
              x2={pointX(active)}
              y1="0"
              y2={height}
              stroke="var(--c-line)"
              strokeWidth="1"
            />
            <circle
              cx={pointX(active)}
              cy={pointY(values[active])}
              r="4"
              fill="var(--c-evergreen)"
              stroke="var(--c-paper)"
              strokeWidth="2"
            />
          </g>
        ) : null}

        {values.map((_, index) => (
          <rect
            key={index}
            x={pointX(index) - width / values.length / 2}
            y="0"
            width={width / values.length}
            height={height}
            fill="transparent"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            onTouchStart={() => setActive(index)}
            onTouchEnd={() => setActive(null)}
          />
        ))}
      </svg>

      <div className="mt-1.5 flex justify-between px-0.5 text-[0.62rem] text-faint" aria-hidden>
        {labels.map((label, index) =>
          index % 2 === 0 || index === labels.length - 1 ? <span key={label}>{label}</span> : null,
        )}
      </div>

      {active !== null ? (
        <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-paper px-3 py-1.5 text-center shadow-lift">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-faint">{labels[active]}</p>
          <p className="num text-[0.86rem] font-semibold text-heading">${values[active]}k</p>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Compact donut with a hover-linked legend. The centre shows the active slice,
 * which keeps the card readable without a separate summary line.
 */
export function DonutChart({
  items,
  ariaLabel,
}: {
  items: { label: string; value: number; tone: string }[];
  ariaLabel: string;
}) {
  const reduced = useCalmMotion();
  const [active, setActive] = React.useState<number | null>(0);
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  // Precompute segment offsets (no mutation during render).
  const segments = items.reduce<{ item: (typeof items)[number]; offset: number; dash: number }[]>(
    (acc, item) => {
      const dash = (item.value / total) * circumference;
      const previous = acc[acc.length - 1];
      acc.push({ item, offset: previous ? previous.offset + previous.dash : 0, dash });
      return acc;
    },
    [],
  );

  const current = active !== null ? items[active] : null;

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0" style={{ width: 112, height: 112 }}>
        <svg viewBox="0 0 100 100" role="img" aria-label={ariaLabel} className="size-full -rotate-90">
          <title>{ariaLabel}</title>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--c-sage)" strokeWidth="13" />
          {segments.map(({ item, offset, dash }, index) => (
            <motion.circle
              key={item.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={item.tone}
              strokeWidth="13"
              strokeDasharray={`${Math.max(0, dash - 2)} ${circumference - dash + 2}`}
              strokeDashoffset={-offset}
              opacity={active === null || active === index ? 1 : 0.25}
              initial={reduced ? { opacity: 1 } : { opacity: 0 }}
              whileInView={{ opacity: active === null || active === index ? 1 : 0.25 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              style={{ transition: "opacity 200ms ease" }}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="num font-display text-[1.3rem] font-semibold leading-none text-heading">
            {current ? `${Math.round((current.value / total) * 100)}%` : "—"}
          </span>
          <span className="mt-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-faint">
            {current?.label ?? ""}
          </span>
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-1">
        {items.map((item, index) => {
          const percent = Math.round((item.value / total) * 100);
          return (
          <li key={item.label}>
            <button
              type="button"
              aria-label={`${item.label}, ${percent}%`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-1 text-[0.74rem] transition-colors",
                active === index ? "bg-sage/70 text-heading" : "text-muted hover:text-heading",
              )}
            >
              <span className="flex items-center gap-2">
                <span className="inline-block size-2 rounded-full" style={{ background: item.tone }} />
                {item.label}
              </span>
              <span className="num font-semibold text-heading">{percent}%</span>
            </button>
          </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Clean horizontal bar list: label, slim track, value. Used for A/R ageing and
 * denial reasons — far easier to scan than a vertical bar chart at this size.
 */
export function BarList({
  items,
  suffix = "%",
  ariaLabel,
  tone = "evergreen",
}: {
  items: { label: string; value: number }[];
  suffix?: string;
  ariaLabel: string;
  tone?: "evergreen" | "gold" | "clay";
}) {
  const reduced = useCalmMotion();
  const max = Math.max(...items.map((item) => item.value)) || 1;
  const tones = { evergreen: "bg-evergreen", gold: "bg-chart-2", clay: "bg-clay" };
  const [active, setActive] = React.useState<number | null>(null);

  return (
    <ul aria-label={ariaLabel} className="space-y-2.5">
      {items.map((item, index) => (
        <motion.li
          key={item.label}
          onMouseEnter={() => setActive(index)}
          onMouseLeave={() => setActive(null)}
          className="group"
          /* The in-view observer must live on an element with stable geometry.
             Observing the fill itself would fail: it starts at scaleX(0), so its
             bounding box has zero width and IntersectionObserver never fires. */
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "w-[9.5rem] shrink-0 truncate text-[0.76rem] transition-colors sm:w-[11rem]",
                active === index ? "text-heading" : "text-muted",
              )}
            >
              {item.label}
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-sage">
              <motion.span
                className={cn("block h-full rounded-full", tones[tone])}
                style={{ width: `${Math.max(4, Math.round((item.value / max) * 100))}%`, originX: 0 }}
                variants={{
                  hidden: { scaleX: reduced ? 1 : 0 },
                  show: {
                    scaleX: 1,
                    transition: reduced ? { duration: 0 } : { duration: 0.65, delay: index * 0.06, ease: EASE },
                  },
                }}
              />
            </span>
            <span className="num w-11 shrink-0 text-right text-[0.76rem] font-semibold text-heading">
              {item.value}
              {suffix}
            </span>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

/** Compact smooth trend for tight surfaces such as the hero card. */
export function MiniTrend({
  values,
  ariaLabel,
  className,
}: {
  values: number[];
  ariaLabel: string;
  className?: string;
}) {
  const reduced = useCalmMotion();
  const width = 240;
  const height = 44;
  const line = smoothPath(values, width, height, 5, 4);
  const area = `${line} L${width},${height} L0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className={cn("h-auto w-full", className)}
    >
      <title>{ariaLabel}</title>
      <defs>
        <linearGradient id="mini-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--c-evergreen)" stopOpacity="0.26" />
          <stop offset="100%" stopColor="var(--c-evergreen)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill="url(#mini-fill)"
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--c-evergreen)"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.35, ease: EASE }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Composite dashboard                                                 */
/* ------------------------------------------------------------------ */

function SampleBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/15 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-gold-ink">
      <CircleDot className="size-2.5" /> Illustrative sample
    </span>
  );
}

const KPI_TILES = [
  { label: "Collections", value: "$182k", delta: "+12.4%", up: true },
  { label: "Claims submitted", value: "1,842", delta: "+3.1%", up: true },
  { label: "Denials", value: "3.1%", delta: "0.8 pts", up: false },
  { label: "Days in A/R", value: "21", delta: "4 days", up: false },
];

const TREND_12 = [98, 104, 102, 116, 120, 128, 126, 136, 142, 150, 156, 164];
const TREND_6 = TREND_12.slice(-6);
const MONTHS_12 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_6 = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function RevenueDashboard({ className }: { className?: string }) {
  const reduced = useCalmMotion();
  const [range, setRange] = React.useState<"6" | "12">("12");
  const values = range === "6" ? TREND_6 : TREND_12;
  const labels = range === "6" ? MONTHS_6 : MONTHS_12;

  return (
    <section
      className={cn("overflow-hidden rounded-3xl border border-line bg-paper shadow-lift", className)}
      aria-labelledby="sample-dashboard-title"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2
            id="sample-dashboard-title"
            className="font-display text-[1rem] font-semibold tracking-[-0.02em] text-heading"
          >
            Revenue cycle overview
          </h2>
          <p className="mt-0.5 text-[0.72rem] text-faint">
            The reporting we review with practices each month
          </p>
        </div>
        <SampleBadge />
      </header>

      <div className="space-y-6 p-5 sm:p-6">
        {/* KPI row — four plain numbers, no decoration */}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {KPI_TILES.map((tile, index) => (
            <motion.div
              key={tile.label}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
            >
              <dt className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">{tile.label}</dt>
              <dd className="num mt-1.5 font-display text-[1.55rem] font-semibold leading-none tracking-[-0.03em] text-heading">
                {tile.value}
              </dd>
              <dd
                className={cn(
                  "mt-1.5 inline-flex items-center gap-1 text-[0.66rem] font-semibold",
                  tile.up ? "text-emerald" : "text-evergreen",
                )}
              >
                {tile.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                {tile.delta}
              </dd>
            </motion.div>
          ))}
        </dl>

        <div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Trend */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.78rem] font-semibold text-heading">Posted payments</p>
              <div className="flex rounded-full border border-line bg-cream/60 p-0.5" role="group" aria-label="Chart time range">
                {(["6", "12"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={range === option}
                    onClick={() => setRange(option)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[0.66rem] font-semibold transition-colors",
                      range === option ? "bg-evergreen text-on-dark" : "text-muted hover:text-heading",
                    )}
                  >
                    {option}M
                  </button>
                ))}
              </div>
            </div>
            <AreaChart
              key={range}
              values={values}
              labels={labels}
              ariaLabel={`Illustrative sample: posted payments over ${range} months, rising from ${values[0]} to ${
                values[values.length - 1]
              } thousand dollars. Sample data, not actual TruPaid performance.`}
            />
          </div>

          {/* Claim status */}
          <div>
            <p className="mb-3 text-[0.78rem] font-semibold text-heading">Claim status</p>
            <DonutChart
              ariaLabel="Illustrative sample claim status: 78 percent paid, 12 percent pending, 7 percent denied, 3 percent rejected."
              items={[
                { label: "Paid", value: 78, tone: "var(--c-evergreen)" },
                { label: "Pending", value: 12, tone: "var(--c-emerald)" },
                { label: "Denied", value: 7, tone: "var(--c-chart-2)" },
                { label: "Rejected", value: 3, tone: "var(--c-clay)" },
              ]}
            />
          </div>
        </div>

        <div className="grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-[0.78rem] font-semibold text-heading">A/R ageing</p>
            <p className="mb-3 text-[0.68rem] text-faint">Share of open dollars by age</p>
            <BarList
              ariaLabel="Illustrative sample accounts receivable ageing: 62 percent 0 to 30 days, 22 percent 31 to 60, 10 percent 61 to 90, 6 percent over 120 days."
              items={[
                { label: "0–30 days", value: 62 },
                { label: "31–60 days", value: 22 },
                { label: "61–90 days", value: 10 },
                { label: "120+ days", value: 6 },
              ]}
            />
          </div>
          <div>
            <p className="mb-1 text-[0.78rem] font-semibold text-heading">Denial reasons</p>
            <p className="mb-3 text-[0.68rem] text-faint">Grouped so each has an owner</p>
            <BarList
              tone="gold"
              ariaLabel="Illustrative sample denial reasons: registration and eligibility 34 percent, coding and medical necessity 27 percent, authorisation 21 percent, timely filing 11 percent, coordination of benefits 7 percent."
              items={[
                { label: "Registration & eligibility", value: 34 },
                { label: "Coding & necessity", value: 27 },
                { label: "Auth / referral", value: 21 },
                { label: "Timely filing", value: 11 },
              ]}
            />
          </div>
        </div>

        <p className="rounded-xl bg-cream/70 px-3.5 py-2.5 text-[0.7rem] leading-relaxed text-faint">
          <strong className="font-semibold text-muted">{ILLUSTRATIVE_LABEL}.</strong> Your dashboard is built from
          your own claims, remittances and A/R ageing.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Verified-fact KPI strip                                             */
/* ------------------------------------------------------------------ */

/**
 * KPI strip that uses ONLY verified facts (see business-facts.ts). No fabricated
 * counts, percentages or dollar figures.
 */
export function VerifiedKpiStrip() {
  const reduced = useCalmMotion();
  const facts = [
    { value: "48–72h", label: "Typical onboarding start", detail: "After required documents and EHR access; not a go-live deadline" },
    { value: "U.S.", label: "Service coverage", detail: "Payer, state and plan rules vary; confirm fit for your practice" },
    { value: "11", label: "Listed service lines", detail: "Confirm scope and availability for the engagement" },
    { value: "24", label: "Listed specialties", detail: "Confirm specialty fit and payer requirements before engagement" },
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {facts.map((fact, index) => (
        <motion.div
          key={fact.label}
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
          className="rounded-2xl border border-line bg-paper p-4 transition-shadow hover:shadow-soft"
        >
          <dt className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">{fact.label}</dt>
          <dd className="num mt-1.5 whitespace-nowrap font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-accent">
            {fact.value}
          </dd>
          <dd className="mt-1.5 text-[0.76rem] leading-snug text-muted">{fact.detail}</dd>
        </motion.div>
      ))}
    </dl>
  );
}
