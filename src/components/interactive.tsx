"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Lightbulb } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion-tokens";

/* ------------------------------------------------------------------ */
/* Interactive revenue-cycle explorer                                  */
/* ------------------------------------------------------------------ */

type Stage = {
  id: string;
  name: string;
  summary: string;
  owner: string;
  target: string;
  friction: string;
  response: string;
  service: { label: string; href: string };
};

const stages: Stage[] = [
  {
    id: "eligibility",
    name: "Eligibility verification",
    summary:
      "Coverage, copay, deductible remaining and authorisation requirements are confirmed before the visit, so the claim is not denied for a registration reason weeks later.",
    owner: "Front-end specialist",
    target: "Before the visit",
    friction: "Coverage and authorization details can vary by payer and may change between scheduling and service.",
    response: "Confirm eligibility, benefits and authorization requirements, then record the source and date checked.",
    service: { label: "Eligibility & Benefits Verification", href: "/services/eligibility-verification" },
  },
  {
    id: "coding",
    name: "Coding & charge review",
    summary:
      "Coding specialists read the documentation, confirm E/M levels, modifiers and payer-specific rules, and query the clinician where support is missing.",
    owner: "Coding specialist",
    target: "Timing agreed in writing",
    friction: "Incomplete documentation, mismatched modifiers or payer-specific edits can hold a charge for review.",
    response: "Compare the charge with the record and applicable payer guidance; route documentation questions for clarification.",
    service: { label: "Medical Coding", href: "/services/medical-coding" },
  },
  {
    id: "submission",
    name: "Claim submission",
    summary:
      "Claims are reviewed against the agreed payer and submission workflow. Rejections are assigned for correction and tracked through the practice's work queue.",
    owner: "Billing lead",
    target: "Timing agreed in writing",
    friction: "Demographic, coding or formatting edits may cause a rejection before adjudication.",
    response: "Review front-end edits, submit through the agreed workflow and route rejections to an owner for correction.",
    service: { label: "Medical Billing & RCM", href: "/services/medical-billing-rcm" },
  },
  {
    id: "processing",
    name: "Payer processing",
    summary:
      "Claims without a payer response are followed on a documented schedule. We do not wait for the next remittance to find out something is stuck.",
    owner: "A/R specialist",
    target: "Schedule agreed at onboarding",
    friction: "A claim with no payer response can age without a clear next action or reference trail.",
    response: "Track status, document payer contacts and set the next follow-up based on the agreed work queue.",
    service: { label: "A/R Management", href: "/services/ar-management" },
  },
  {
    id: "posting",
    name: "Payment posting",
    summary:
      "Remittances are posted daily, contractual adjustments applied from the fee schedule, and allowed amounts compared with contracted rates to catch short-pays.",
    owner: "Posting specialist",
    target: "Cadence agreed in writing",
    friction: "Remittance details may not match expected contractual adjustments or the submitted claim.",
    response: "Post remittance details, compare allowed amounts with the applicable fee schedule and flag variances for review.",
    service: { label: "Charge & Payment Posting", href: "/services/charge-payment-posting" },
  },
  {
    id: "ar",
    name: "A/R follow-up",
    summary:
      "Open balances are worked by age, dollar value and payer behaviour, with documented payer contact, reference numbers and next-action dates.",
    owner: "A/R specialist",
    target: "Work cadence agreed in writing",
    friction: "Open balances can be overlooked when age, payer behavior and prior actions are not visible together.",
    response: "Prioritize balances by agreed criteria and preserve payer reference numbers, next steps and follow-up dates.",
    service: { label: "A/R Management", href: "/services/ar-management" },
  },
  {
    id: "denials",
    name: "Denial management",
    summary:
      "Denials can be categorized by reason and assigned for correction, appeal review or a documented write-off recommendation, subject to the agreed scope and practice approval.",
    owner: "Denials specialist",
    target: "Targets agreed in writing",
    friction: "Appeal windows, missing records and recurring denial reasons can be missed without timely triage.",
    response: "Categorize the denial, check the applicable payer rule and documentation, then correct, appeal or request practice direction.",
    service: { label: "Denial Management & Appeals", href: "/services/denial-management-appeals" },
  },
  {
    id: "reporting",
    name: "Reporting & review",
    summary:
      "You receive clean-claim rate, days in A/R by bucket, denial trends and provider-level detail — the same numbers we use internally, reviewed with you monthly.",
    owner: "Account manager",
    target: "Review cadence agreed at onboarding",
    friction: "Summary totals alone may hide aging balances, recurring denial reasons or payer-specific patterns.",
    response: "Review available reporting by agreed measures and document follow-up actions with the practice.",
    service: { label: "Financial Reporting & Analytics", href: "/services/financial-reporting" },
  },
];

export function RevenueCycleInteractive() {
  const [active, setActive] = React.useState(0);
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = stages.length - 1;
    let next = active;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = active === last ? 0 : active + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = active === 0 ? last : active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const stage = stages[active];

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-paper shadow-soft">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        {/* stage list */}
        <div className="border-b border-line bg-surface2/60 p-4 sm:p-5 lg:border-b-0 lg:border-r">
          <p className="px-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-faint">
            Select a stage · {stages.length} steps
          </p>
          <div
            role="tablist"
            aria-label="Revenue cycle stages"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-1"
          >
            {stages.map((item, index) => {
              const selected = index === active;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  role="tab"
                  id={`stage-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`stage-panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(index)}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[0.82rem] font-medium transition-colors",
                    selected
                      ? "border-evergreen/40 bg-paper text-evergreen shadow-soft"
                      : "border-transparent text-muted hover:border-line hover:bg-paper/70 hover:text-heading",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[0.6rem] font-bold transition-colors",
                      selected ? "bg-evergreen text-on-dark" : "bg-sage text-heading",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 leading-snug">{item.name}</span>
                  <ChevronRight
                    className={cn(
                      "size-3.5 shrink-0 transition-transform",
                      selected ? "translate-x-0 text-evergreen" : "-translate-x-1 text-faint opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* panel */}
        <div
          role="tabpanel"
          id={`stage-panel-${stage.id}`}
          aria-labelledby={`stage-tab-${stage.id}`}
          className="relative p-6 sm:p-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.id}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: MOTION.duration.standard, ease: MOTION.ease }}
            >
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-evergreen">
                Stage {String(active + 1).padStart(2, "0")} of {stages.length}
              </p>
              <h3 className="mt-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.03em] text-heading sm:text-[1.7rem]">
                {stage.name}
              </h3>
              <p className="mt-3 max-w-xl text-[0.94rem] leading-relaxed text-muted">{stage.summary}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-cream/60 p-4">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">Common operational friction</p>
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">{stage.friction}</p>
                </div>
                <div className="rounded-2xl border border-evergreen/20 bg-sage/60 p-4">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-evergreen">TruPaid workflow</p>
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">{stage.response}</p>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
                <div>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">Owner</dt>
                  <dd className="mt-1 text-[0.86rem] font-semibold text-heading">{stage.owner}</dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-faint">Turnaround target</dt>
                  <dd className="mt-1 text-[0.86rem] font-semibold text-heading">{stage.target}</dd>
                </div>
              </dl>

              <Link
                href={stage.service.href}
                className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[0.78rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-evergreen"
              >
                {stage.service.label} <ArrowRight className="size-3.5" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Illustrative workflow comparison (not client performance data)      */
/* ------------------------------------------------------------------ */

export function WorkflowComparison() {
  const [position, setPosition] = React.useState(50);
  const emphasizeDocumented = position > 50;

  return (
    <section aria-labelledby="workflow-comparison-title" className="rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-8">
      <div className="max-w-3xl">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-evergreen">Illustrative workflow view</p>
        <h3 id="workflow-comparison-title" className="mt-2 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.03em] text-heading sm:text-[1.8rem]">
          Compare an unstructured queue with a documented work queue.
        </h3>
        <p className="mt-2 max-w-2xl text-[0.9rem] leading-relaxed text-muted">
          A conceptual example only. It contains no client records, performance metrics or claim outcomes.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className={`rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${!emphasizeDocumented ? "border-evergreen/40 bg-cream shadow-soft" : "border-line bg-cream/60"}`}>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.13em] text-faint">Unstructured queue</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <li className="rounded-xl border border-line bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Claim status<span className="mt-1 block font-semibold text-heading">Unclear</span></li>
            <li className="rounded-xl border border-line bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Last action<span className="mt-1 block font-semibold text-heading">Not recorded</span></li>
            <li className="rounded-xl border border-line bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Next step<span className="mt-1 block font-semibold text-heading">Unassigned</span></li>
          </ul>
        </div>
        <div className={`rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${emphasizeDocumented ? "border-evergreen/40 bg-sage shadow-soft" : "border-line bg-sage/50"}`}>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.13em] text-evergreen">Documented work queue</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <li className="rounded-xl border border-evergreen/20 bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Claim status<span className="mt-1 block font-semibold text-heading">Tracked</span></li>
            <li className="rounded-xl border border-evergreen/20 bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Last action<span className="mt-1 block font-semibold text-heading">Recorded</span></li>
            <li className="rounded-xl border border-evergreen/20 bg-paper p-4 text-[0.86rem] leading-relaxed text-muted">Next step<span className="mt-1 block font-semibold text-heading">Owner + date</span></li>
          </ul>
        </div>
      </div>
      <label htmlFor="workflow-comparison-range" className="mt-5 block text-[0.82rem] font-semibold text-heading">
        Choose which illustrative view to emphasize
      </label>
      <input
        id="workflow-comparison-range"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-valuetext={`Emphasizing the ${emphasizeDocumented ? "documented work queue" : "unstructured queue"}`}
        className="mt-2 min-h-11 w-full cursor-ew-resize accent-evergreen focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-evergreen"
      />
      <p className="mt-1 text-[0.76rem] leading-relaxed text-faint">
        This interaction is illustrative; actual workflows, reporting and responsibilities are scoped with each practice.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Service finder                                                      */
/* ------------------------------------------------------------------ */

const challenges = [
  { id: "denials", label: "Claims keep getting denied", service: { label: "Denial Management & Appeals", href: "/services/denial-management-appeals" }, why: "Denials need triage inside a few days, a reason category and a named owner — otherwise appeal windows close while the claim sits in A/R." },
  { id: "unpaid", label: "Claims are unpaid or stuck", service: { label: "A/R Management", href: "/services/ar-management" }, why: "Open balances have to be worked by age, value and payer behaviour, with documented payer contact and next-action dates." },
  { id: "enrollment", label: "A provider still cannot bill", service: { label: "Credentialing & Provider Enrollment", href: "/services/credentialing-enrollment" }, why: "Enrollment gaps — CAQH attestation, payer applications, group affiliation — stop claims being paid even when the provider is licensed." },
  { id: "coverage", label: "Coverage surprises at the visit", service: { label: "Eligibility & Benefits Verification", href: "/services/eligibility-verification" }, why: "Eligibility and authorisation checks belong at scheduling, not after the denial arrives." },
  { id: "auth", label: "Prior authorisations are missed", service: { label: "Prior Authorization", href: "/services/prior-authorization" }, why: "Authorisations expire or run out of units quietly. They need to be tracked by service, units remaining and expiry date." },
  { id: "outsource", label: "We want the whole cycle handled", service: { label: "Medical Billing & RCM", href: "/services/medical-billing-rcm" }, why: "The proposed scope documents ownership for eligibility, coding, submission, posting, follow-up and reporting where those services are included." },
];

export function ServiceFinder() {
  const [selected, setSelected] = React.useState<string | null>(null);
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const match = challenges.find((item) => item.id === selected);

  return (
    <div className="rounded-3xl border border-line bg-paper p-6 shadow-soft sm:p-8">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint/60 text-pine">
          <Lightbulb className="size-4.5" />
        </span>
        <div>
          <h3 className="font-display text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-heading">
            What is your biggest billing problem right now?
          </h3>
          <p className="mt-1 text-[0.84rem] text-muted">
            Choose one — we will point you at the service that addresses it. No form required.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Billing challenges">
        {challenges.map((item) => {
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(active ? null : item.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.8rem] font-medium transition-colors",
                active
                  ? "border-evergreen bg-evergreen text-on-dark"
                  : "border-line text-muted hover:border-evergreen/40 hover:text-evergreen",
              )}
            >
              {active ? <Check className="size-3.5" strokeWidth={3} /> : null}
              {item.label}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-5">
        <AnimatePresence mode="wait" initial={false}>
          {match ? (
            <motion.div
              key={match.id}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-evergreen/25 bg-sage/60 p-5"
            >
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-evergreen">
                Recommended starting point
              </p>
              <p className="mt-1.5 text-[1rem] font-semibold text-heading">{match.service.label}</p>
              <p className="mt-1.5 max-w-xl text-[0.86rem] leading-relaxed text-muted">{match.why}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={match.service.href}
                  className="inline-flex items-center gap-1.5 rounded-full bg-evergreen px-4 py-2 text-[0.78rem] font-semibold text-on-dark transition-colors hover:bg-forest"
                >
                  Explore {match.service.label} <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/request-billing-review"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[0.78rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-evergreen"
                >
                  Request a Billing Review
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-dashed border-line p-5 text-[0.84rem] text-muted"
            >
              Pick a problem above. If none of them fit, the whole revenue cycle may be the better starting point —
              see{" "}
              <Link href="/services" className="font-semibold text-evergreen underline-offset-2 hover:underline">
                all services
              </Link>
              .
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
