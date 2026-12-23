"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  animate,
} from "framer-motion";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion-tokens";

const EASE = MOTION.ease;
const DEFAULT_TYPEWRITER_PHRASES = ["Claims. Denials. A/R. Clarity.", "A clearer revenue cycle."];

/** Decorative typewriter; the complete phrase remains available to assistive tech. */
export function TypewriterLine({ phrases = DEFAULT_TYPEWRITER_PHRASES, className }: { phrases?: string[]; className?: string }) {
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const [phraseIndex, setPhraseIndex] = React.useState(0);
  const [visible, setVisible] = React.useState(phrases[0] ?? "Revenue cycle, made clear.");

  React.useEffect(() => {
    if (reduced || phrases.length < 2) return;
    let charIndex = phrases[0].length;
    let deleting = true;
    let phrase = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = phrases[phrase];
      if (deleting) {
        charIndex = Math.max(0, charIndex - 1);
        setVisible(current.slice(0, charIndex));
        if (charIndex === 0) {
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          setPhraseIndex(phrase);
          timer = setTimeout(tick, 240);
          return;
        }
      } else {
        const next = phrases[phrase];
        charIndex = Math.min(next.length, charIndex + 1);
        setVisible(next.slice(0, charIndex));
        if (charIndex === next.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
      }
      timer = setTimeout(tick, deleting ? 32 : 48);
    };
    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [phrases, reduced]);

  const complete = phrases.join(" ");
  return <span className={className} aria-label={complete}><span aria-hidden="true">{reduced ? phrases[0] : visible}<span className={cn("ml-0.5 inline-block h-[0.9em] w-px translate-y-0.5 bg-current", !reduced && "animate-pulse")} /></span><span className="sr-only">{complete}</span><span className="sr-only" aria-live="polite">{phrases[phraseIndex]}</span></span>;
}

/* ------------------------------------------------------------------ */
/* Page transitions                                                    */
/* ------------------------------------------------------------------ */

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  return (
    <motion.div
      key={pathname}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Pointer-only decorative scramble; source phrase stays exposed to screen readers. */
export function TextScramble({ text, className }: { text: string; className?: string }) {
  const reducedOs = useReducedMotion();
  const reducedPref = useReducedMotionPref();
  const reduced = reducedOs || reducedPref;
  const [display, setDisplay] = React.useState(text);
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  React.useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const scramble = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    if (timer.current) clearInterval(timer.current);
    let frame = 0;
    timer.current = setInterval(() => {
      frame += 1;
      setDisplay(frame >= 8 ? text : [...text].map((char, index) => {
        if (char === " " || index < frame - 2) return char;
        return chars[Math.floor(Math.random() * chars.length)];
      }).join(""));
      if (frame >= 8 && timer.current) {
        clearInterval(timer.current);
        timer.current = null;
      }
    }, 32);
  };

  return <span className={className} onPointerEnter={scramble}><span aria-hidden="true">{display}</span><span className="sr-only">{text}</span></span>;
}

/* ------------------------------------------------------------------ */
/* Word-by-word headline reveal                                        */
/* ------------------------------------------------------------------ */

export function SplitHeading({
  text,
  className,
  delay = 0,
  accentWords = [],
}: {
  text: string;
  className?: string;
  delay?: number;
  accentWords?: string[];
}) {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const words = text.split(" ");

  return (
    <span className={cn("inline-block", className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <motion.span
            className={cn(
              "inline-block",
              accentWords.includes(word.replace(/[.,]/g, "")) && "text-evergreen highlight-sweep",
            )}
            // Keep server-rendered words visible even if hydration or motion scripts fail.
            // The hero copy is essential content; it must not depend on an animation completing.
            initial={false}
            animate={{ y: "0%", opacity: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 0.42, delay: delay + index * 0.035, ease: EASE }}
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Lenis smooth scrolling                                              */
/* ------------------------------------------------------------------ */

export function SmoothScroll() {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;

  React.useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const onAnchor = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length < 2) return;
      const element = document.querySelector(href);
      if (!element) return;
      event.preventDefault();
      lenis.scrollTo(element as HTMLElement, { offset: -90 });
    };
    document.addEventListener("click", onAnchor);

    return () => {
      document.removeEventListener("click", onAnchor);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}

/* ------------------------------------------------------------------ */
/* Scroll progress + back to top                                       */
/* ------------------------------------------------------------------ */

export function ScrollUtilities() {
  const { scrollYProgress, scrollY } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = scrollY.on("change", (value) => setVisible(value > 900));
    return () => unsubscribe();
  }, [scrollY]);

  return (
    <>
      <motion.div
        aria-hidden
        style={{ scaleX: width }}
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-evergreen via-emerald to-gold"
      />
      <motion.button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        initial={false}
        animate={{ opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none", y: visible ? 0 : 12 }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-24 right-5 z-50 grid size-10 place-items-center rounded-full border border-line bg-paper text-heading shadow-soft hover:bg-mint md:bottom-8 md:right-8"
      >
        <ArrowUp className="size-4" />
      </motion.button>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Reveal helpers                                                      */
/* ------------------------------------------------------------------ */

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  as?: "div" | "section" | "li" | "span";
};

export function Reveal({ children, className, delay = 0, y = 22, once = true, as = "div" }: RevealProps) {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const MotionTag = as === "li" ? motion.li : as === "span" ? motion.span : as === "section" ? motion.section : motion.div;
  return (
    <MotionTag
      className={className}
      initial={reduced ? undefined : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.18, margin: "0px 0px -60px" }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </MotionTag>
  );
}

export function Stagger({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.08, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24 },
        show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Animated number counter                                             */
/* ------------------------------------------------------------------ */

const subscribeHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export function Counter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const useReduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const hydrated = React.useSyncExternalStore(subscribeHydration, getHydratedSnapshot, getServerHydrationSnapshot);
  const motionValue = useMotionValue(value);
  const formatted = `${prefix}${value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
  const display = useTransform(motionValue, (latest) =>
    `${prefix}${latest.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`,
  );

  React.useEffect(() => {
    if (!hydrated || !inView) return;
    if (reduced) {
      motionValue.set(value);
      return;
    }
    motionValue.set(0);
    const controls = animate(motionValue, value, { duration: 1.8, ease: EASE });
    return () => controls.stop();
  }, [hydrated, inView, motionValue, reduced, value]);

  return <motion.span ref={ref} className={cn("num", className)}>{hydrated ? display : formatted}</motion.span>;
}

/* ------------------------------------------------------------------ */
/* Subtle tilt card for pointer devices                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Pointer spotlight (card micro-interaction)                          */
/* ------------------------------------------------------------------ */

export function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const osReduced = useReducedMotion();
  const prefReduced = useReducedMotionPref();

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (osReduced || prefReduced || event.pointerType !== "mouse") return;
    const element = ref.current;
    if (!element || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    element.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={onMove} className={cn("spotlight", className)}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic wrapper for CTAs                                           */
/* ------------------------------------------------------------------ */

export function Magnetic({
  children,
  className,
  strength = 14,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const useReduced = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * strength);
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  return (
    <motion.div
      className={className}
      whileHover={reduced ? undefined : { y: -6 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
