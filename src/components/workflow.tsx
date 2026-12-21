"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

/**
 * Compact revenue-cycle workflow.
 *
 * Eight stages, three words each — a visitor should understand the whole cycle at
 * a glance. Selecting a stage reveals one short sentence, its owner and a link to
 * the service that covers it. Stage names/owners are always rendered in the DOM so
 * the process stays crawlable and readable without interaction.
 */
type Stage = {
  id: string;
  name: string;
  short: string;
  owner: string;
  href: string;
  service: string;
};

const STAGES: Stage[] = [
  { id: "eligibility", name: "Eligibility", short: "Coverage confirmed before the visit.", owner: "Front-end specialist", href: "/services/eligibility-verification", service: "Eligibility & Benefits" },
  { id: "charges", name: "Charge capture", short: "Charges captured using your agreed workflow.", owner: "Charge-entry team", href: "/services/charge-payment-posting", service: "Charge & Payment Posting" },
  { id: "coding", name: "Coding", short: "Documentation turned into accurate codes.", owner: "Coding specialist", href: "/services/medical-coding", service: "Medical Coding" },
  { id: "submission", name: "Submission", short: "Scrubbed against payer rules, then sent.", owner: "Billing lead", href: "/services/medical-billing-rcm", service: "Medical Billing & RCM" },
  { id: "posting", name: "Payment posting", short: "Remittances applied daily and reconciled.", owner: "Posting specialist", href: "/services/charge-payment-posting", service: "Charge & Payment Posting" },
  { id: "denials", name: "Denials", short: "Prioritize denials by payer, age and next action.", owner: "Denials specialist", href: "/services/denial-management-appeals", service: "Denial Management & Appeals" },
  { id: "ar", name: "A/R follow-up", short: "Open balances worked by age and payer.", owner: "A/R specialist", href: "/services/ar-management", service: "A/R Management" },
  { id: "reporting", name: "Reporting", short: "The numbers reviewed with you monthly.", owner: "Account manager", href: "/services/financial-reporting", service: "Financial Reporting" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function RevenueWorkflow({ dark = false }: { dark?: boolean }) {
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const [active, setActive] = React.useState(2);

  return (
    <div className={cn("rounded-3xl border p-4 sm:p-6", dark ? "border-white/12 bg-white/[0.03]" : "border-line bg-paper shadow-soft")}>
      {/* stage rail */}
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, index) => {
          const selected = index === active;
          return (
            <li key={stage.id}>
              <button
                type="button"
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                aria-pressed={selected}
                className={cn(
                  "flex h-full w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all",
                  selected
                    ? dark
                      ? "border-mint/40 bg-white/[0.07]"
                      : "border-evergreen/40 bg-cream"
                    : dark
                      ? "border-transparent hover:border-white/15"
                      : "border-transparent hover:border-line hover:bg-cream/60",
                )}
              >
                <span
                  className={cn(
                    "num grid size-6 shrink-0 place-items-center rounded-full text-[0.6rem] font-bold transition-colors",
                    selected
                      ? dark
                        ? "bg-mint text-pine"
                        : "bg-evergreen text-on-dark"
                      : dark
                        ? "bg-white/10 text-on-dark/70"
                        : "bg-sage text-heading",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "text-[0.84rem] font-semibold leading-tight",
                    selected ? (dark ? "text-on-dark" : "text-heading") : dark ? "text-on-dark/70" : "text-muted",
                  )}
                >
                  {stage.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* selected detail — one sentence, owner, link */}
      <motion.div
        key={STAGES[active].id}
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE }}
        className={cn(
          "mt-4 rounded-2xl border p-4 sm:p-5",
          dark ? "border-white/10 bg-white/[0.04]" : "border-line bg-cream/60",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className={cn("text-[0.62rem] font-bold uppercase tracking-[0.14em]", dark ? "text-mint/70" : "text-evergreen")}>
              {STAGES[active].owner}
            </p>
            <p className={cn("mt-1.5 text-[0.95rem] font-medium", dark ? "text-on-dark" : "text-heading")}>
              {STAGES[active].short}
            </p>
          </div>
          <Link
            href={STAGES[active].href}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.74rem] font-semibold transition-colors",
              dark
                ? "border-white/15 text-on-dark hover:border-mint/50 hover:text-mint"
                : "border-line text-heading hover:border-evergreen/40 hover:text-evergreen",
            )}
          >
            {STAGES[active].service} <ArrowRight className="size-3" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
