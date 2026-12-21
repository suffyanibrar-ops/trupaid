"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Reading progress bar for long-form articles.
 * Uses requestAnimationFrame-throttled scroll maths and a transform (no layout
 * thrash). Absolutely positioned so it never shifts content (CLS-safe).
 */
export function ReadingProgress({ targetId }: { targetId?: string }) {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let frame: number | null = null;

    const measure = () => {
      frame = null;
      const target = targetId ? document.getElementById(targetId) : null;
      const top = target ? target.offsetTop : 0;
      const height = target ? target.offsetHeight : document.body.scrollHeight;
      const viewport = window.innerHeight;
      const scrolled = window.scrollY - top;
      const total = Math.max(1, height - viewport);
      setProgress(Math.min(1, Math.max(0, scrolled / total)));
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [targetId]);

  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[75] h-[3px] bg-transparent">
      <div
        className="h-full origin-left bg-gradient-to-r from-evergreen via-emerald to-gold transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Table of contents with scroll-spy. Anchor links are handled by the Lenis
 * listener in SmoothScroll, so keyboard and smooth scrolling both work.
 */
export function TableOfContents({
  items,
  className,
}: {
  items: { id: string; text: string }[];
  className?: string;
}) {
  const [activeId, setActiveId] = React.useState(items[0]?.id ?? "");

  React.useEffect(() => {
    if (!items.length) return;
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!sections.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: [0, 1] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav aria-label="Table of contents" className={cn("rounded-2xl border border-line bg-paper p-5", className)}>
      <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-faint">On this page</p>
      <ol className="mt-3 space-y-1">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "block rounded-lg border-l-2 py-1.5 pl-3 pr-2 text-[0.8rem] leading-snug transition-colors",
                  active
                    ? "border-evergreen bg-sage/60 font-semibold text-evergreen"
                    : "border-transparent text-muted hover:border-line hover:text-heading",
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
