"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Check, CheckCircle2, Clock, Loader2, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import {
  EXIT_COOLDOWN_KEY,
  EXIT_CONVERTED_KEY,
  EXIT_ELIGIBILITY,
  EXIT_STORAGE_KEY,
  isExcludedRoute,
  isClosed,
  loadExitState,
  openOffer,
  reduce,
  saveExitState,
  type ExitEvent,
  type ExitState,
} from "@/lib/exit-intent-machine";
import { trackEvent } from "@/lib/track";
import { cn } from "@/lib/utils";

const FIRST_BENEFITS = [
  "A structured look at how claims move through your practice",
  "Where they stall, why they are denied, and what sits in A/R",
  "Practical, prioritised changes — whether you work with us or not",
];

export function ExitIntent() {
  const pathname = usePathname();
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  const [state, setState] = React.useState<ExitState>("NOT_ELIGIBLE");
  const [mounted, setMounted] = React.useState(false);
  const stateRef = React.useRef<ExitState>("NOT_ELIGIBLE");
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const lastFocus = React.useRef<Element | null>(null);
  const dismissedAtRef = React.useRef<number>(0);
  const engagedAtRef = React.useRef<number>(0);
  const engagedRef = React.useRef(false);

  const setBoth = React.useCallback((next: ExitState) => {
    stateRef.current = next;
    setState(next);
    try {
      saveExitState(window.sessionStorage, next);
    } catch {
      /* storage unavailable: in-memory state still drives this visit */
    }
  }, []);

  const dispatch = React.useCallback(
    (event: ExitEvent) => {
      const next = reduce(stateRef.current, event);
      if (next !== stateRef.current) setBoth(next);
      return next;
    },
    [setBoth],
  );

  const dismiss = React.useCallback(() => {
    const current = openOffer(stateRef.current);
    if (current === null) return;
    dismissedAtRef.current = Date.now();
    trackEvent(current === 1 ? "exit_intent_first_dismissed" : "exit_intent_second_dismissed", window.location.pathname);
    dispatch("DISMISS");
    if (current === 2) {
      try {
        window.localStorage.setItem(EXIT_COOLDOWN_KEY, String(Date.now() + EXIT_ELIGIBILITY.completionCooldownMs));
      } catch {
        /* ignore */
      }
    }
    const target = lastFocus.current as HTMLElement | null;
    window.setTimeout(() => target?.focus?.(), 80);
  }, [dispatch]);

  /* ------------------------------------------------------------ */
  /* Hydrate from session storage; suppress if already converted   */
  /* ------------------------------------------------------------ */
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      try {
        if (window.sessionStorage.getItem(EXIT_CONVERTED_KEY) === "1") {
          setBoth("CONVERTED");
          return;
        }
        const stored = loadExitState(window.sessionStorage);
        // A page load must never leave a stale "open" state on screen.
        const normalised: ExitState =
          stored === "FIRST_OPEN" ? "FIRST_DISMISSED" : stored === "SECOND_OPEN" ? "COMPLETED" : stored;
        setBoth(normalised);

        // 7-day cooldown after a completed sequence (localStorage, best-effort).
        const cooldownUntil = Number(window.localStorage.getItem(EXIT_COOLDOWN_KEY) ?? 0);
        if (normalised === "COMPLETED" && cooldownUntil > Date.now()) return;
      } catch {
        setBoth("NOT_ELIGIBLE");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [setBoth]);

  /* ------------------------------------------------------------ */
  /* Engagement: time on site + meaningful scroll / interaction    */
  /* ------------------------------------------------------------ */
  React.useEffect(() => {
    if (!mounted || isExcludedRoute(pathname)) return;
    if (stateRef.current === "CONVERTED" || stateRef.current === "COMPLETED") return;
    if (engagedRef.current) return;

    let scrolled = false;
    const onScroll = () => {
      if (window.scrollY > 320) scrolled = true;
    };
    const onInteract = () => {
      scrolled = true;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onInteract, { passive: true });
    document.addEventListener("pointerdown", onInteract, { passive: true });

    const timer = window.setTimeout(() => {
      if (!scrolled) return;
      if (isExcludedRoute(window.location.pathname)) return;
      engagedRef.current = true;
      engagedAtRef.current = Date.now();
      if (stateRef.current === "NOT_ELIGIBLE") dispatch("ENGAGE");
    }, EXIT_ELIGIBILITY.minTimeMs);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onInteract);
      document.removeEventListener("pointerdown", onInteract);
    };
  }, [mounted, pathname, dispatch]);

  /* ------------------------------------------------------------ */
  /* Conversion → absorb                                           */
  /* ------------------------------------------------------------ */
  React.useEffect(() => {
    const onConverted = () => dispatch("CONVERT");
    window.addEventListener("tp:converted", onConverted);
    return () => window.removeEventListener("tp:converted", onConverted);
  }, [dispatch]);

  /* ------------------------------------------------------------ */
  /* Cooldown between dismissal and the second offer               */
  /* ------------------------------------------------------------ */
  React.useEffect(() => {
    if (state !== "FIRST_DISMISSED") return;
    const elapsed = Date.now() - dismissedAtRef.current;
    const remaining = Math.max(0, EXIT_ELIGIBILITY.cooldownMs - elapsed);
    const timer = window.setTimeout(() => dispatch("COOLDOWN_ELAPSED"), remaining);
    return () => window.clearTimeout(timer);
  }, [state, dispatch]);

  /* ------------------------------------------------------------ */
  /* Exit intent: desktop pointer, mobile scroll-up fallback       */
  /* ------------------------------------------------------------ */
  React.useEffect(() => {
    if (!mounted) return;

    const canShow = () =>
      !isExcludedRoute(window.location.pathname) &&
      isClosed(stateRef.current) &&
      (stateRef.current === "READY_FOR_FIRST" || stateRef.current === "READY_FOR_SECOND") &&
      document.querySelector('[role="dialog"][aria-modal="true"]') === null &&
      Date.now() - dismissedAtRef.current > EXIT_ELIGIBILITY.cooldownMs - 1000;

    const fire = () => {
      if (!canShow()) return;
      const before = stateRef.current;
      const next = dispatch("EXIT_INTENT");
      if (before === next) return;
      lastFocus.current = document.activeElement;
      trackEvent(next === "FIRST_OPEN" ? "exit_intent_first_shown" : "exit_intent_second_shown", window.location.pathname);
    };

    // Desktop detection: a real mouse movement is the most reliable signal.
    // `(pointer: fine)` alone is false on some desktops and nearly all headless
    // or hybrid devices, which would wrongly send mouse users to the touch path.
    let sawMouse = false;
    let mouseListener: ((event: MouseEvent) => void) | null = null;

    const fireFromPointer = () => {
      if (!sawMouse) return;
      fire();
    };

    // Arm the mouse-out listener only once genuine mouse movement is observed.
    mouseListener = (event: MouseEvent) => {
      if (!event.movementX && !event.movementY) return;
      if (sawMouse) return;
      sawMouse = true;
      document.addEventListener("mouseout", onMouseOut);
    };

    const onMouseOut = (event: MouseEvent) => {
      if (event.relatedTarget !== null) return; // still inside the page
      if (event.clientY > 0) return; // not travelling toward the browser chrome
      fireFromPointer();
    };

    window.addEventListener("mousemove", mouseListener, { passive: true });

    // Touch alternative: once the visitor has spent time and explored a real
    // portion of the page, a deliberate return-scroll can show the offer. It is
    // not tied to browser chrome/back gestures and the two-stage machine caps it.
    const touchCapable = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
    let lastY = window.scrollY;
    let maxScrollY = window.scrollY;
    let armed = false;
    const armTimer = window.setTimeout(() => {
      armed = true;
    }, 35_000);

    const onScroll = () => {
      const y = window.scrollY;
      maxScrollY = Math.max(maxScrollY, y);
      if (!touchCapable || sawMouse || !armed || !engagedRef.current) {
        lastY = y;
        return;
      }
      const pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const depthThreshold = Math.min(900, Math.max(320, pageHeight * 0.28));
      const returningUp = lastY - y > 140;
      lastY = y;
      if (maxScrollY >= depthThreshold && returningUp && Date.now() - engagedAtRef.current >= 12_000) fire();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(armTimer);
      window.removeEventListener("scroll", onScroll);
      if (mouseListener) window.removeEventListener("mousemove", mouseListener);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [mounted, dispatch]);

  /* ------------------------------------------------------------ */
  /* Dialog behaviour: scroll lock, Escape, focus trap, restore    */
  /* ------------------------------------------------------------ */
  const offer = openOffer(state);
  const isOpen = offer !== null;

  React.useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFirst = window.setTimeout(() => {
      const target = dialogRef.current?.querySelector<HTMLElement>("button[data-close]");
      target?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, dismiss]);

  const transition = reduced
    ? { duration: 0.01 }
    : ({ duration: 0.3, ease: [0.22, 1, 0.36, 1] } as const);

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.2 }}
        >
          <div
            className="absolute inset-0 bg-ink/55 backdrop-blur-[3px]"
            onClick={dismiss}
            aria-hidden
          />

          <motion.div
            ref={dialogRef}
            onFocusCapture={(event) => {
              const target = event.target;
              if (target instanceof HTMLElement && target.matches("input, select, textarea")) {
                window.requestAnimationFrame(() => target.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }));
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-intent-title"
            aria-describedby="exit-intent-desc"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            transition={transition}
            className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-[520px] touch-pan-y overscroll-contain overflow-y-auto rounded-3xl border border-line bg-paper shadow-lift sm:max-h-[92vh]"
          >
            <button
              type="button"
              data-close
              onClick={dismiss}
              aria-label={offer === 1 ? "Close offer and continue browsing" : "Close and continue browsing"}
              className="sticky top-2 z-20 float-right mr-3 -mb-11 mt-2 grid size-11 place-items-center rounded-full border border-line bg-paper text-heading shadow-soft transition-colors hover:border-evergreen/40 hover:text-evergreen focus-visible:outline-offset-2"
            >
              <X className="size-4" />
            </button>

            {offer === 1 ? <FirstOffer onDismiss={dismiss} onConvert={() => dispatch("CONVERT")} /> : <SecondOffer onDismiss={dismiss} />}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 1 — request a billing review                                  */
/* ------------------------------------------------------------------ */

function FirstOffer({ onDismiss, onConvert }: { onDismiss: () => void; onConvert: () => void }) {
  const [form, setForm] = React.useState({ fullName: "", email: "", practiceName: "", website: "" });
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = React.useState("");
  const shown = React.useRef(false);

  React.useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    trackEvent("exit_intent_first_cta_clicked", "impression");
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!form.fullName.trim()) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) return setError("Enter a valid work email.");
    if (form.website) return; // honeypot

    setStatus("loading");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          practiceName: form.practiceName.trim() || undefined,
          phone: "",
          source: "exit-intent-first",
          intent: "billing-review",
          service: "Medical Billing & RCM",
          landingPage: window.location.pathname,
          message: "Requested a billing review from the exit-intent offer (stage 1).",
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || data.ok !== true) throw new Error(data.error ?? "Submission failed");
      trackEvent("billing_review_submitted", "exit-intent-first");
      onConvert();
      setStatus("success");
    } catch {
      setStatus("error");
      setError("We could not save your request. Please call +1 (475) 347-7370.");
    }
  };

  if (status === "success") {
    return (
      <div className="p-7 sm:p-8">
        <span className="grid size-12 place-items-center rounded-full bg-mint text-evergreen">
          <CheckCircle2 className="size-6" />
        </span>
        <h2 id="exit-intent-title" className="mt-4 font-display text-[1.5rem] font-semibold leading-tight tracking-[-0.03em] text-heading">
          Request received — thank you.
        </h2>
        <p id="exit-intent-desc" className="mt-2 text-[0.9rem] leading-relaxed text-muted">
          A revenue specialist will confirm receipt and agree the next step with you. One more thing: no
          patient information is ever needed for this conversation.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/" onClick={onDismiss} className="rounded-full bg-evergreen px-4 py-2 text-[0.82rem] font-semibold text-on-dark">
            Continue reading
          </Link>
          <a href="tel:+14753477370" className="rounded-full border border-line px-4 py-2 text-[0.82rem] font-semibold text-heading">
            Call +1 (475) 347-7370
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-t-3xl gradient-ink px-6 pb-6 pt-7 text-on-dark sm:px-8">
        <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-mint/80">
            <Clock className="size-3" /> Before you go
          </p>
          <h2 id="exit-intent-title" className="mt-3 font-display text-[1.6rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[1.85rem]">
            Could your billing process be leaving revenue unnoticed?
          </h2>
          <p id="exit-intent-desc" className="mt-2.5 max-w-md text-[0.88rem] leading-relaxed text-on-dark/70">
            Take a closer look at how claims move through your practice — and at the areas that may deserve
            attention.
          </p>
        </div>
      </div>

      <div className="px-6 pb-7 pt-5 sm:px-8">
        <ul className="space-y-2">
          {FIRST_BENEFITS.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[0.84rem] leading-snug text-muted">
              <Check className="mt-0.5 size-3.5 shrink-0 text-emerald" strokeWidth={3} />
              {item}
            </li>
          ))}
        </ul>

        <form onSubmit={submit} className="mt-5 grid gap-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[0.66rem] font-bold uppercase tracking-[0.1em] text-faint">Full name *</span>
              <input
                value={form.fullName}
                onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                autoComplete="name"
                placeholder="Dr. Alex Morgan"
                className="h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-[0.88rem] text-heading placeholder:text-faint focus:border-evergreen focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[0.66rem] font-bold uppercase tracking-[0.1em] text-faint">Work email *</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                autoComplete="email"
                placeholder="you@practice.com"
                className="h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-[0.88rem] text-heading placeholder:text-faint focus:border-evergreen focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-[0.66rem] font-bold uppercase tracking-[0.1em] text-faint">
              Practice name <span className="font-normal normal-case tracking-normal">(optional)</span>
            </span>
            <input
              value={form.practiceName}
              onChange={(event) => setForm({ ...form, practiceName: event.target.value })}
              autoComplete="organization"
              placeholder="Riverside Family Medicine"
              className="h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-[0.88rem] text-heading placeholder:text-faint focus:border-evergreen focus:outline-none"
            />
          </label>

          <div className="absolute -left-[9999px]" aria-hidden>
            <label>
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) => setForm({ ...form, website: event.target.value })}
              />
            </label>
          </div>

          {error ? (
            <p role="alert" className="text-[0.78rem] font-medium text-clay">
              {error}
            </p>
          ) : null}

          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-evergreen px-5 text-[0.86rem] font-semibold text-on-dark transition-colors hover:bg-forest disabled:opacity-60"
            >
              {status === "loading" ? <Loader2 className="size-4 animate-spin" /> : null}
              Request a Billing Review <ArrowRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="h-11 rounded-full px-4 text-[0.82rem] font-semibold text-muted transition-colors hover:text-heading"
            >
              Maybe later
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-faint">
            <ShieldCheck className="mt-0.5 size-3 shrink-0" />
            Please do not include patient information. No business associate agreement is created by submitting
            this form — we sign one before any patient data is exchanged.
          </p>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage 2 — a different offer, a different purpose                    */
/* ------------------------------------------------------------------ */

const SECOND_LINKS = [
  {
    title: "Medical billing guides",
    text: "How the revenue cycle works, why claims are denied, days in A/R and credentialing — with sources to verify.",
    href: "/guides",
    icon: BookOpen,
    cta: "Read the guides",
  },
  {
    title: "Onboarding checklist & glossary",
    text: "What to prepare before a billing transition, plus the terms every billing partner should be able to explain.",
    href: "/provider-resources",
    icon: Check,
    cta: "Open provider resources",
  },
  {
    title: "Talk to our team",
    text: "Prefer a conversation? Twenty minutes, no slides, and we will tell you what we would change first.",
    href: "/request-consultation",
    icon: ArrowRight,
    cta: "Request a consultation",
  },
];

function SecondOffer({ onDismiss }: { onDismiss: () => void }) {
  const shown = React.useRef(false);

  React.useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    trackEvent("exit_intent_second_shown", "provider-resources");
  }, []);

  const click = (label: string) => {
    trackEvent("exit_intent_second_cta_clicked", label);
    onDismiss();
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-t-3xl mesh-dark px-6 pb-6 pt-7 text-on-dark sm:px-8">
        <div aria-hidden className="absolute inset-0 dot-grid opacity-20" />
        <div className="relative">
          <p className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-mint/80">
            <BookOpen className="size-3" /> One more thing
          </p>
          <h2 id="exit-intent-title" className="mt-3 font-display text-[1.6rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[1.85rem]">
            Not ready to discuss your billing yet?
          </h2>
          <p id="exit-intent-desc" className="mt-2.5 max-w-md text-[0.88rem] leading-relaxed text-on-dark/70">
            Start by understanding the billing and revenue-cycle issues worth reviewing in your practice. No
            call required.
          </p>
        </div>
      </div>

      <div className="px-6 pb-7 pt-5 sm:px-8">
        <ul className="grid gap-2.5">
          {SECOND_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => click(item.title)}
                className={cn(
                  "group flex items-start gap-3 rounded-2xl border border-line bg-cream/50 p-4 transition-all",
                  "hover:-translate-y-0.5 hover:border-evergreen/40 hover:bg-paper hover:shadow-soft",
                )}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint/60 text-pine">
                  <item.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-semibold text-heading">{item.title}</span>
                  <span className="mt-0.5 block text-[0.78rem] leading-relaxed text-muted">{item.text}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-evergreen">
                    {item.cta} <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-[0.68rem] leading-relaxed text-faint">
            That is the last prompt — we will not interrupt again this session.
          </p>
          <button
            type="button"
            onClick={onDismiss}
            className="shrink-0 rounded-full border border-line px-4 py-2 text-[0.78rem] font-semibold text-heading transition-colors hover:border-evergreen/40"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/** Exposed for the state-machine test harness (scripts/exit-intent-test.ts). */
export const __exitStorageKeys = { EXIT_STORAGE_KEY, EXIT_COOLDOWN_KEY, EXIT_CONVERTED_KEY };
