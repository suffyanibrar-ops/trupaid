"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarClock, MessageSquare, Phone, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useLiveEvents } from "@/components/live";
import { company } from "@/lib/content";

export function LiveDesk() {
  const [open, setOpen] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const { events, stats, connected } = useLiveEvents(3);
  const [nudge, setNudge] = React.useState(false);

  React.useEffect(() => {
    if (dismissed) return;
    const timer = setTimeout(() => setNudge(true), 9000);
    return () => clearTimeout(timer);
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 hidden md:block">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-[340px] overflow-hidden rounded-2xl border border-line bg-paper shadow-lift"
          >
            <div className="relative gradient-ink px-4 py-3.5 text-on-dark">
              <button
                type="button"
                aria-label="Close live desk"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-white/10 text-on-dark/70 transition-colors hover:bg-white/20 hover:text-on-dark"
              >
                <X className="size-3.5" />
              </button>
              <p className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-mint/80">
                <span className="live-dot" /> Live revenue desk
              </p>
              <p className="mt-1.5 pr-8 text-[0.9rem] font-semibold">
                {stats.specialistsOnline} specialists online
              </p>
              <p className="mt-0.5 text-[0.72rem] text-on-dark/65">
                {connected ? "Streaming real-time client activity" : "Average reply within one business day"}
              </p>
            </div>

            <ul className="space-y-1.5 px-3 pt-3">
              {events.slice(0, 2).map((event) => (
                <li key={event.id} className="flex items-start gap-2 rounded-lg bg-cream/70 px-2.5 py-2">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-emerald" />
                  <div className="min-w-0">
                    <p className="truncate text-[0.74rem] font-medium text-heading">{event.message}</p>
                    <p className="text-[0.6rem] text-faint">{event.minutesAgo} min ago</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 p-3">
              <a
                href={`tel:${company.phoneHref}`}
                className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5 text-[0.8rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:bg-sage/50"
              >
                <span className="flex items-center gap-2">
                  <Phone className="size-3.5 text-evergreen" /> Call the revenue desk
                </span>
                <span className="num text-[0.72rem] text-faint">{company.phone}</span>
              </a>
              <Link
                href="/contact"
                className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5 text-[0.8rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:bg-sage/50"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="size-3.5 text-evergreen" /> Request a callback
                </span>
                <ArrowRight className="size-3.5 text-faint" />
              </Link>
              <Link
                href="/request-billing-review"
                className="flex items-center justify-between rounded-xl bg-evergreen px-3 py-2.5 text-[0.8rem] font-semibold text-paper transition-colors hover:bg-forest"
              >
                <span className="flex items-center gap-2">
                  <CalendarClock className="size-3.5" /> Request a Billing Review
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
              <p className="flex items-center justify-center gap-1.5 pt-0.5 text-[0.62rem] text-faint">
                <ShieldCheck className="size-3" /> HIPAA-conscious · no PHI required
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="launcher" className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={() => {
                setOpen(true);
                setNudge(false);
              }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="group flex items-center gap-2.5 rounded-full border border-line bg-paper py-2 pl-2.5 pr-4 shadow-lift transition-all hover:border-evergreen/30 hover:-translate-y-0.5"
            >
              <span className="relative grid size-8 place-items-center rounded-full bg-evergreen text-paper">
                <MessageSquare className="size-4" />
                <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-paper bg-emerald" />
              </span>
              <span className="text-left">
                <span className="block text-[0.74rem] font-semibold leading-none text-heading">Live revenue desk</span>
                <span className="mt-1 block text-[0.62rem] leading-none text-faint">
                  {stats.specialistsOnline} specialists online
                </span>
              </span>
            </motion.button>
            <button
              type="button"
              aria-label="Dismiss live desk"
              onClick={() => setDismissed(true)}
              className="grid size-6 place-items-center rounded-full border border-line bg-paper text-faint shadow-soft transition-colors hover:text-heading"
            >
              <X className="size-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {nudge && !open ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute bottom-full left-0 mb-2 w-[240px] rounded-xl border border-line bg-paper p-3 shadow-lift"
          >
            <button
              type="button"
              aria-label="Dismiss tip"
              onClick={() => setNudge(false)}
              className="absolute right-2 top-2 text-heading/30 hover:text-heading"
            >
              <X className="size-3" />
            </button>
            <p className="text-[0.74rem] font-semibold text-heading">Curious what your billing leaves behind?</p>
            <p className="mt-0.5 text-[0.68rem] leading-relaxed text-faint">
              Model it in 3 minutes — no call required.
            </p>
            <Link
              href="/request-billing-review"
              className="mt-2 inline-flex items-center gap-1 text-[0.7rem] font-bold text-evergreen"
              onClick={() => setNudge(false)}
            >
              Open the calculator <ArrowRight className="size-3" />
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
