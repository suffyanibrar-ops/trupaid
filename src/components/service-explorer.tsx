"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, CircleAlert } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Icon } from "@/components/icon";
import { useReducedMotionPref } from "@/components/preferences";
import { trackEvent } from "@/lib/track";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Interactive service explorer (tabs, keyboard accessible)            */
/* ------------------------------------------------------------------ */

export type ExplorerService = {
  slug: string;
  name: string;
  icon: string;
  summary: string;
  points: string[];
  keyword: string;
};

export function ServiceExplorer({ services }: { services: ExplorerService[] }) {
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  const [active, setActive] = React.useState(0);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const started = React.useRef(false);

  const select = (index: number) => {
    setActive(index);
    if (!started.current) {
      started.current = true;
      trackEvent("service_tab_selected", services[index].name);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = services.length - 1;
    let next = active;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const service = services[active];

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-paper shadow-soft">
      <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
        {/* tabs */}
        <div
          role="tablist"
          aria-label="Revenue cycle services"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="border-b border-line bg-surface2/60 p-3 lg:border-b-0 lg:border-r"
        >
          {services.map((item, index) => {
            const selected = index === active;
            return (
              <button
                key={item.slug}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                role="tab"
                id={`svc-tab-${item.slug}`}
                aria-selected={selected}
                aria-controls={`svc-panel-${item.slug}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(index)}
                onMouseEnter={() => select(index)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[0.84rem] font-medium transition-all",
                  selected
                    ? "border-evergreen/40 bg-paper text-evergreen shadow-soft"
                    : "border-transparent text-muted hover:border-line hover:bg-paper/70 hover:text-heading",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-lg transition-colors",
                    selected ? "bg-evergreen text-on-dark" : "bg-sage text-heading",
                  )}
                >
                  <Icon name={item.icon} className="size-3.5" strokeWidth={1.8} />
                </span>
                <span className="flex-1 leading-snug">{item.name}</span>
                <ArrowRight
                  className={cn(
                    "size-3.5 shrink-0 transition-all",
                    selected ? "translate-x-0 text-evergreen" : "-translate-x-1 text-faint opacity-0",
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* panel */}
        <div
          role="tabpanel"
          id={`svc-panel-${service.slug}`}
          aria-labelledby={`svc-tab-${service.slug}`}
          className="p-6 sm:p-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={service.slug}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-evergreen">
                {service.keyword}
              </p>
              <h3 className="mt-2 font-display text-[1.4rem] font-semibold leading-tight tracking-[-0.03em] text-heading sm:text-[1.65rem]">
                {service.name}
              </h3>
              <p className="mt-3 max-w-xl text-[0.94rem] leading-relaxed text-muted">{service.summary}</p>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {service.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[0.84rem] leading-snug text-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} />
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-evergreen px-4 py-2 text-[0.8rem] font-semibold text-on-dark transition-colors hover:bg-forest"
                >
                  Explore {service.name} <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/request-billing-review"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[0.8rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-evergreen"
                >
                  Request a Billing Review
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Billing model comparison                                            */
/* ------------------------------------------------------------------ */

type ModelKey = "inhouse" | "outsourced" | "hybrid";

const MODELS: {
  key: ModelKey;
  label: string;
  bestFor: string;
  rows: { label: string; value: string }[];
  considerations: string[];
}[] = [
  {
    key: "inhouse",
    label: "In-house billing",
    bestFor: "Practices with stable, experienced billing staff and a simple payer mix.",
    rows: [
      { label: "Who does the work", value: "Your employees handle eligibility, charge entry, submission, posting, denials and A/R follow-up." },
      { label: "Administrative load", value: "Recruiting, training, covering leave and keeping payer knowledge current falls on the practice." },
      { label: "Visibility", value: "Reporting reflects whatever your team can produce; it is usually tied to one system." },
      { label: "Scalability", value: "Adding providers or locations means adding staff, with a lag while they are trained." },
      { label: "Continuity risk", value: "One billing lead leaving can interrupt cash flow while a replacement learns the payers." },
      { label: "Cost shape", value: "Fixed payroll and software, regardless of how collections move month to month." },
    ],
    considerations: [
      "Works well when billing is a core competency your team enjoys",
      "You keep full, direct control over priorities",
      "Sensitive to turnover and to knowledge concentrated in one person",
    ],
  },
  {
    key: "outsourced",
    label: "Outsourced billing",
    bestFor: "Practices that cannot absorb turnover, want coding and denials covered, or are losing revenue they cannot see.",
    rows: [
      { label: "Who does the work", value: "A named billing team (plus coders and A/R specialists) works inside your EHR and under your NPIs and payer contracts." },
      { label: "Administrative load", value: "Recruiting, training and payer-rule maintenance sit with the billing company; your staff keeps patient-facing tasks." },
      { label: "Visibility", value: "Contractually defined reporting: clean-claim rate, days in A/R by bucket, denial trends and provider detail." },
      { label: "Scalability", value: "Volume can be added without hiring; a new provider or location does not need a new billing hire." },
      { label: "Continuity risk", value: "Lower key-person risk for your practice — but you depend on the vendor's own staffing quality." },
      { label: "Cost shape", value: "Usually a percentage of collections or a flat monthly fee; scope and exclusions decide the value." },
    ],
    considerations: [
      "Ask who owns inherited aged A/R before you sign",
      "Review renewal, termination, data ownership and transition terms in the agreement",
      "Confirm turnaround targets and the escalation path in writing",
    ],
  },
  {
    key: "hybrid",
    label: "Combined (in-house + specialist support)",
    bestFor: "Practices with an internal biller who need coding, denials or credentialing depth, or overflow during growth.",
    rows: [
      { label: "Who does the work", value: "Your biller keeps day-to-day charge entry and payment posting; the outside team takes coding, denial management, A/R cleanup or credentialing." },
      { label: "Administrative load", value: "Split by scope. Clear written boundaries matter more here than in either single model." },
      { label: "Visibility", value: "Reporting has to be reconciled across two owners of the same ledger — agree the source of truth." },
      { label: "Scalability", value: "Flexible: you can move scope either way as volume or staffing changes." },
      { label: "Continuity risk", value: "Protected if the internal biller leaves, provided the specialist scope covers the critical stages." },
      { label: "Cost shape", value: "Usually project or targeted-service fees layered on existing payroll." },
    ],
    considerations: [
      "Most practices start here before considering full RCM",
      "Avoid ambiguity: name one owner for every stage of the cycle",
      "Useful when one specific problem (denials, credentialing) is the real issue",
    ],
  },
];

export function ModelComparison() {
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  const [active, setActive] = React.useState<ModelKey>("inhouse");
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const model = MODELS.find((item) => item.key === active) ?? MODELS[0];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = MODELS.findIndex((item) => item.key === active);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % MODELS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + MODELS.length) % MODELS.length;
    else return;
    event.preventDefault();
    setActive(MODELS[next].key);
    trackEvent("comparison_tab_selected", MODELS[next].label);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-paper shadow-soft">
      <div
        role="tablist"
        aria-label="Billing models compared"
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line bg-surface2/60 p-2"
      >
        {MODELS.map((item, index) => {
          const selected = item.key === active;
          return (
            <button
              key={item.key}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              role="tab"
              id={`model-tab-${item.key}`}
              aria-selected={selected}
              aria-controls={`model-panel-${item.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                setActive(item.key);
                trackEvent("comparison_tab_selected", item.label);
              }}
              className={cn(
                "flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-[0.82rem] font-semibold transition-all",
                selected ? "bg-evergreen text-on-dark shadow-soft" : "text-muted hover:bg-paper hover:text-heading",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`model-panel-${model.key}`}
        aria-labelledby={`model-tab-${model.key}`}
        className="p-6 sm:p-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={model.key}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[0.82rem] leading-relaxed text-muted">
              <span className="font-semibold text-heading">A reasonable fit when: </span>
              {model.bestFor}
            </p>

            <dl className="mt-5 divide-y divide-line border-y border-line">
              {model.rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-3.5 sm:grid-cols-[0.32fr_0.68fr] sm:gap-4">
                  <dt className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-faint">{row.label}</dt>
                  <dd className="text-[0.88rem] leading-relaxed text-muted">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-faint">Operational considerations</p>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {model.considerations.map((item) => (
                  <li key={item} className="flex items-start gap-2 rounded-xl bg-cream/60 p-3 text-[0.8rem] leading-snug text-muted">
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-evergreen" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="border-t border-line bg-cream/50 px-6 py-3 text-[0.72rem] leading-relaxed text-faint sm:px-8">
        This comparison describes common operating models in U.S. medical billing. It is general information,
        not advice for a specific practice — the right model depends on your specialty, payer mix, staffing and
        volume. We work with practices in all three configurations.
      </p>
    </div>
  );
}
