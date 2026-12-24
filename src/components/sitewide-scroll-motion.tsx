"use client";

import { useReducedMotion as useFramerReducedMotion } from "framer-motion";
import * as React from "react";
import { useReducedMotionPref } from "@/components/preferences";

/**
 * Lightweight sitewide GSAP scroll scene: brand-tinted section glows drift with
 * the reader's scroll position. Content is never hidden or rearranged, and the
 * scene is completely skipped when either reduced-motion preference is active.
 */
export function SitewideScrollMotion() {
  const osReduced = useFramerReducedMotion();
  const appReduced = useReducedMotionPref();
  const reduced = osReduced || appReduced;

  React.useEffect(() => {
    if (reduced) return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;

    (async () => {
      const [gsapModule, triggerModule] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = triggerModule.ScrollTrigger ?? triggerModule.default;
      gsap.registerPlugin(ScrollTrigger);

      context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("main section.section-air").forEach((section) => {
          gsap.to(section, {
            "--section-glow-position": "100%",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        });
      });
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduced]);

  return null;
}
