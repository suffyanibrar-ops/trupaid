"use client";

import { motion, useReducedMotion as useFramerReduced } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Revenue dashboard (illustrative) mock                                              */
/* ------------------------------------------------------------------ */

const bars = [42, 56, 48, 68, 62, 78, 71, 86, 80, 94, 88, 100];
const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

/* ------------------------------------------------------------------ */
/* GSAP-powered claim flow                                             */
/* ------------------------------------------------------------------ */

const flowStages = [
  {
    label: "Eligibility",
    title: "Coverage verified before the visit",
    detail: "Real-time 270/271 checks surface copays, deductibles and auth requirements at scheduling.",
    metric: "Same-day",
  },
  {
    label: "Charge capture",
    title: "Documentation becomes accurate codes",
    detail: "Coding specialists validate E/M levels, modifiers and payer-specific rules.",
    metric: "24–48h",
  },
  {
    label: "Scrub & submit",
    title: "Claims checked against payer rulesets",
    detail: "Pre-submission scrubbing clears syntax and medical-necessity flags.",
    metric: "Checked pre-submission",
  },
  {
    label: "Adjudication",
    title: "Every payer response tracked",
    detail: "No-response claims are escalated by day 14 instead of waiting for the next remittance.",
    metric: "Day 14 follow-up",
  },
  {
    label: "Post & recover",
    title: "Underpayments flagged, denials appealed",
    detail: "Posting variance review plus a documented appeal process with recovery reporting.",
    metric: "100% worked",
  },
];

export function ClaimFlowSection() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const lineRef = React.useRef<HTMLDivElement>(null);
  const osReduced = useFramerReduced();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  React.useEffect(() => {
    if (reduced) return;
    let context: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const gsapModule = await import("gsap");
      const scrollTriggerModule = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
      gsap.registerPlugin(ScrollTrigger);
      if (!rootRef.current || !lineRef.current) return;

      context = gsap.context(() => {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            transformOrigin: "top center",
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top 65%",
              end: "bottom 75%",
              scrub: 0.6,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-flow-stage]").forEach((stage) => {
          gsap.fromTo(
            stage,
            { opacity: 0.35, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: { trigger: stage, start: "top 82%", toggleActions: "play none none reverse" },
            },
          );
        });
      }, rootRef);
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="relative mt-12">
      <div className="absolute left-[19px] top-2 hidden h-[calc(100%-2rem)] w-px bg-forest/10 md:block">
        <div ref={lineRef} className="h-full w-px origin-top bg-gradient-to-b from-evergreen via-emerald to-gold" />
      </div>
      <ol className="space-y-4">
        {flowStages.map((stage, index) => (
          <li key={stage.label} data-flow-stage className="relative md:pl-16">
            <span className="absolute left-0 top-5 hidden size-10 place-items-center rounded-full border border-line bg-paper text-[0.7rem] font-bold text-evergreen shadow-soft md:grid">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="grid gap-3 rounded-2xl border border-line bg-paper/80 p-5 transition-colors hover:border-evergreen/25 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:p-6">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-evergreen/70">{stage.label}</p>
                <h3 className="mt-1.5 text-[1.05rem] font-semibold text-heading">{stage.title}</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{stage.detail}</p>
              </div>
              <span className="justify-self-start rounded-full bg-sage px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-pine sm:justify-self-end">
                {stage.metric}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
