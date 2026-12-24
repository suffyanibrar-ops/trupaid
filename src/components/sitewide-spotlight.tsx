"use client";

import * as React from "react";

/** Pointer-following light accent for linked cards across every route. Decorative only. */
export function SitewideSpotlight() {
  React.useEffect(() => {
    const selector = "main a.group[class*='rounded-2xl'][class*='bg-paper'], main a.group[class*='rounded-3xl'][class*='bg-paper']";
    let active: HTMLElement | null = null;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const card = (event.target as HTMLElement | null)?.closest<HTMLElement>(selector) ?? null;
      if (active && active !== card) active.removeAttribute("data-spotlight-active");
      active = card;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      card.setAttribute("data-spotlight-active", "true");
    };
    const clear = () => {
      active?.removeAttribute("data-spotlight-active");
      active = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", clear);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", clear);
      clear();
    };
  }, []);

  return null;
}
