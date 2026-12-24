"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import * as React from "react";
import { Icon } from "@/components/icon";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

type ResultMethod = { title: string; detail: string; icon: string };

/** Interactive, evidence-first explainer for how performance is evaluated. */
export function ResultsExplorer({ items }: { items: ResultMethod[] }) {
  const [active, setActive] = React.useState(0);
  const osReduced = useReducedMotion();
  const appReduced = useReducedMotionPref();
  const reduced = osReduced || appReduced;
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active];

  const moveTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (active + 1) % items.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (active - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-line bg-paper shadow-lift">
      <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
        <div className="border-b border-line bg-surface2/70 p-4 sm:p-6 lg:border-b-0 lg:border-r">
          <p className="px-2 text-[0.65rem] font-bold uppercase tracking-[0.17em] text-faint">A transparent measurement approach</p>
          <div role="tablist" aria-label="How TruPaid reviews performance" onKeyDown={moveTab} className="mt-4 grid gap-2">
            {items.map((item, index) => {
              const selected = active === index;
              return (
                <button
                  key={item.title}
                  ref={(element) => { tabRefs.current[index] = element; }}
                  type="button"
                  role="tab"
                  id={`results-tab-${index}`}
                  aria-selected={selected}
                  aria-controls={`results-panel-${index}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(index)}
                  className={cn(
                    "group flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300",
                    selected
                      ? "border-evergreen/30 bg-paper text-heading shadow-soft"
                      : "border-transparent text-muted hover:border-line hover:bg-paper/80",
                  )}
                >
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl transition-colors", selected ? "bg-evergreen text-on-dark" : "bg-mint/70 text-evergreen")}>
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.82rem] font-semibold leading-snug">{item.title}</span>
                    <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.1em] text-faint">Step {String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <ArrowRight aria-hidden className={cn("size-4 shrink-0 transition-transform", selected ? "translate-x-0 text-evergreen" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100")} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-gradient-to-br from-ink via-[#1d3d66] to-evergreen p-6 text-on-dark sm:p-9 lg:min-h-[390px] lg:p-11">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand-orange/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 size-72 rounded-full bg-brand-blue/35 blur-3xl" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              id={`results-panel-${active}`}
              role="tabpanel"
              aria-labelledby={`results-tab-${active}`}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="flex items-center gap-2 text-[0.67rem] font-bold uppercase tracking-[0.17em] text-white/65">
                <span className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10">
                  <Icon name={current.icon} className="size-4 text-white" />
                </span>
                Measurement step {String(active + 1).padStart(2, "0")}
              </div>
              <h3 className="mt-7 max-w-xl font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[2rem]">{current.title}</h3>
              <p className="mt-4 max-w-xl text-[0.92rem] leading-[1.75] text-white/75">{current.detail}</p>
              <p className="mt-6 flex items-start gap-2 border-t border-white/15 pt-4 text-[0.76rem] leading-relaxed text-white/70">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-orange" />
                Measures, definitions and limits are agreed in scope. Any patient-level information requires approved secure handling.
              </p>
            </motion.div>
          </AnimatePresence>
          <div aria-hidden className="relative mt-8 flex gap-1.5">
            {items.map((_, index) => <span key={index} className={cn("h-1 rounded-full transition-all duration-300", active === index ? "w-8 bg-brand-orange" : "w-3 bg-white/25")} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
