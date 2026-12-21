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
import { ArrowUp } from "lucide-react";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion-tokens";

const EASE = MOTION.ease;

/* ------------------------------------------------------------------ */
/* Page transitions                                                    */
/* ------------------------------------------------------------------ */

export function PageTransition({ children }: { children: React.ReactNode }) {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  return (
    <motion.div
      initial={reduced ? undefined : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </motion.div>
  );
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
              accentWords.includes(word.replace(/[.,]/g, "")) && "text-evergreen",
            )}
            initial={reduced ? undefined : { y: "105%", opacity: 0 }}
            animate={reduced ? undefined : { y: "0%", opacity: 1 }}
            transition={{ duration: 0.72, delay: delay + index * 0.045, ease: EASE }}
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

export function Reveal({ children, className, delay = 0, y = 22, once = true }: RevealProps) {
  const useReduced = useReducedMotion();
  const osReduced = useReduced;
  const prefReduced = useReducedMotionPref();
  const reduced = osReduced || prefReduced;
  return (
    <motion.div
      className={className}
      initial={reduced ? undefined : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.18, margin: "0px 0px -60px" }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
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
  const motionValue = useMotionValue(reduced ? value : 0);
  const display = useTransform(motionValue, (latest) =>
    `${prefix}${latest.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`,
  );

  React.useEffect(() => {
    if (!inView) return;
    if (reduced) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 1.8, ease: EASE });
    return () => controls.stop();
  }, [inView, motionValue, reduced, value]);

  return <motion.span ref={ref} className={cn("num", className)}>{display}</motion.span>;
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

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    element.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} onMouseMove={onMove} className={cn("spotlight", className)}>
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

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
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
      onMouseMove={onMove}
      onMouseLeave={reset}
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
