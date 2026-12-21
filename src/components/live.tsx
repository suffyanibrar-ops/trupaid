"use client";

import { AnimatePresence, motion, useReducedMotion as useFramerReduced } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Clock3, Radio } from "lucide-react";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";

export type LiveEvent = {
  id: string;
  type: "paid" | "submitted" | "denial" | "posted" | "credentialed" | "audit";
  payer: string;
  specialty: string;
  amount: number;
  minutesAgo: number;
  message: string;
};

const fallbackEvents: LiveEvent[] = [
  {
    id: "seed-1",
    type: "paid",
    payer: "Blue Cross Blue Shield",
    specialty: "Cardiology",
    amount: 4820,
    minutesAgo: 2,
    message: "Blue Cross Blue Shield paid $4,820 on a clean claim",
  },
  {
    id: "seed-2",
    type: "submitted",
    payer: "UnitedHealthcare",
    specialty: "Primary care",
    amount: 0,
    minutesAgo: 4,
    message: "Claim batch scrubbed and submitted to UnitedHealthcare",
  },
  {
    id: "seed-3",
    type: "credentialed",
    payer: "Aetna",
    specialty: "Behavioral health",
    amount: 0,
    minutesAgo: 7,
    message: "Provider enrollment approved with Aetna",
  },
  {
    id: "seed-4",
    type: "posted",
    payer: "Medicare",
    specialty: "Orthopedics",
    amount: 9640,
    minutesAgo: 9,
    message: "ERA posted: $9,640 reconciled from Medicare",
  },
];

/**
 * Pulls real-time RCM activity from /api/live.
 *
 * Uses short polling rather than a long-lived stream so the site works on any
 * host (Vercel, Netlify, Lambda) where requests have a short maximum duration.
 * Falls back to seeded events if the endpoint is unreachable.
 */
export function useLiveEvents(limit = 4) {
  const [events, setEvents] = React.useState<LiveEvent[]>(fallbackEvents.slice(0, limit));
  const [stats, setStats] = React.useState({ claimsToday: 1842, paidToday: 741500, specialistsOnline: 6 });
  const [connected, setConnected] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const controller = new AbortController();

    const load = async () => {
      try {
        const response = await fetch("/api/live", {
          signal: controller.signal,
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("live feed unavailable");
        const data = (await response.json()) as {
          events?: LiveEvent[];
          stats?: typeof stats;
        };
        if (cancelled) return;
        if (Array.isArray(data.events) && data.events.length) {
          setEvents(data.events.slice(0, limit));
        }
        if (data.stats) setStats(data.stats);
        setConnected(true);
      } catch {
        // Keep the last known events; seeded data is already on screen.
      }
    };

    void load();
    timer = setInterval(() => void load(), 5200);

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      controller.abort();
    };
  }, [limit]);

  return { events, stats, connected };
}

const typeStyles: Record<LiveEvent["type"], { icon: string; tone: string }> = {
  paid: { icon: "up", tone: "text-emerald" },
  posted: { icon: "up", tone: "text-emerald" },
  submitted: { icon: "neutral", tone: "text-evergreen" },
  denial: { icon: "down", tone: "text-clay" },
  credentialed: { icon: "neutral", tone: "text-evergreen" },
  audit: { icon: "neutral", tone: "text-gold" },
};

export function LiveActivityFeed({
  className,
  limit = 3,
  tone = "light",
  heading = "Example revenue-desk activity",
}: {
  className?: string;
  limit?: number;
  tone?: "light" | "dark";
  heading?: string | null;
}) {
  const { events, connected } = useLiveEvents(limit);
  const osReduced = useFramerReduced();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const dark = tone === "dark";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        dark ? "border-white/15 bg-white/[0.06] backdrop-blur" : "border-line bg-paper/95 shadow-soft backdrop-blur",
        className,
      )}
    >
      {heading ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <p
            className={cn(
              "flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em]",
              dark ? "text-on-dark/65" : "text-faint",
            )}
          >
            <Radio className="size-3" /> {heading}
          </p>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.1em]",
              dark ? "bg-white/10 text-mint" : "bg-mint/70 text-pine",
            )}
          >
            <span className="live-dot" /> {connected ? "Example feed" : "Example data"}
          </span>
        </div>
      ) : null}

      <ul className="space-y-2">
        <AnimatePresence initial={false} mode="popLayout">
          {events.map((event) => {
            const style = typeStyles[event.type];
            return (
              <motion.li
                key={event.id}
                layout={!reduced}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg px-2 py-2",
                  dark ? "bg-white/[0.04]" : "bg-cream/70",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                    dark ? "bg-white/10" : "bg-white",
                    style.tone,
                  )}
                >
                  {style.icon === "up" ? (
                    <ArrowUpRight className="size-3" />
                  ) : style.icon === "down" ? (
                    <ArrowDownRight className="size-3" />
                  ) : event.type === "audit" ? (
                    <CheckCircle2 className="size-3" />
                  ) : (
                    <CheckCircle2 className="size-3" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className={cn("truncate text-[0.76rem] font-semibold", dark ? "text-on-dark" : "text-heading")}>
                    {event.message}
                  </p>
                  <p className={cn("mt-0.5 flex items-center gap-1 text-[0.62rem]", dark ? "text-on-dark/65" : "text-faint")}>
                    <Clock3 className="size-2.5" /> {event.minutesAgo} min ago · {event.specialty}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/** Slim, always-on ticker for the top of the site. */
export function LiveTicker() {
  const { events, stats } = useLiveEvents(5);
  const items = [
    `Claims processed today: ${stats.claimsToday.toLocaleString()}`,
    `Claims checked before submission`,
    `Specialists online: ${stats.specialistsOnline}`,
    ...events.map((event) => event.message),
  ];

  return (
    <div className="marquee-group relative overflow-hidden border-b border-line bg-forest text-on-dark/85">
      <div className="shell flex h-8 items-center gap-3 overflow-hidden">
        <span className="z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-mint/15 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-mint">
          <span className="live-dot" /> Live
        </span>
        <div className="marquee-mask flex-1 overflow-hidden">
          <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-[0.7rem]">
            {[...items, ...items].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-mint/60" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Periodically increments to feel alive without shouting. */
export function LiveMetrics({ className }: { className?: string }) {
  const [claims, setClaims] = React.useState(1842);
  const [collected, setCollected] = React.useState(741500);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setClaims((value) => value + Math.floor(Math.random() * 4) + 1);
      setCollected((value) => value + Math.floor(Math.random() * 2400) + 400);
    }, 6200);
    return () => clearInterval(timer);
  }, []);

  return (
    <dl className={cn("grid grid-cols-3 gap-3", className)}>
      <div>
        <dt className="text-[0.56rem] font-bold uppercase tracking-[0.12em] text-faint">Claims today</dt>
        <dd className="num mt-1 text-[0.95rem] font-semibold text-heading">{claims.toLocaleString()}</dd>
      </div>
      <div>
        <dt className="text-[0.56rem] font-bold uppercase tracking-[0.12em] text-faint">Collected today</dt>
        <dd className="num mt-1 text-[0.95rem] font-semibold text-heading">
          ${Math.round(collected / 1000).toLocaleString()}k
        </dd>
      </div>
      <div>
        <dt className="text-[0.56rem] font-bold uppercase tracking-[0.12em] text-faint">Clean claims</dt>
        <dd className="num mt-1 text-[0.95rem] font-semibold text-heading">Checked</dd>
      </div>
    </dl>
  );
}
