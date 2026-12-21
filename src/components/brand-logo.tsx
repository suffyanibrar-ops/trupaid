"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  invert?: boolean;
  compact?: boolean;
  className?: string;
  size?: "md" | "lg";
};

/**
 * TruPaid Billing brand lockup.
 *
 * Uses the real logo extracted from the current TruPaid website (shipped in
 * /public/brand). If the PNG cannot be loaded — for example in a deployment
 * where binary files were not transferred — we fall back to an inline SVG
 * monogram + wordmark so branding is always correct.
 */
export function Logo({ invert = false, compact = false, className, size = "md" }: LogoProps) {
  const [failed, setFailed] = React.useState(false);

  const imgSrc = compact
    ? invert
      ? "/brand/mark-white.png"
      : "/brand/mark-dark.png"
    : invert
      ? "/brand/trupaid-logo-white.png"
      : "/brand/trupaid-logo-dark.png";

  const heights = { md: "h-8 sm:h-9", lg: "h-11 sm:h-12" } as const;
  const markSize = compact ? "size-8 sm:size-9" : "size-9 sm:size-10";
  const ink = invert ? "#f6f3e8" : "#0a352a";
  const accent = invert ? "#bfe8cf" : "#178168";

  if (failed) {
    return (
      <span className={cn("flex items-center gap-2.5", className)} aria-label="TruPaid Billing Services">
        <span
          className={cn(
            "grid shrink-0 place-items-center rounded-[0.65rem] border",
            markSize,
            invert ? "border-white/20 bg-white/[0.06]" : "border-line bg-paper",
          )}
        >
          <svg viewBox="0 0 64 44" className="h-[62%] w-auto" aria-hidden>
            <path d="M6 10h26M19 10v26" stroke={ink} strokeWidth="6" strokeLinecap="round" />
            <path
              d="M34 10h8c6 0 10 4 10 9s-4 9-10 9h-8V10Zm0 18c0 5 2 8 6 10"
              fill="none"
              stroke={ink}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M44 20h3.5M45.75 18.25v3.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        {!compact ? (
          <span className="leading-none">
            <span
              className="block font-display text-[1.02rem] font-bold leading-none tracking-[-0.035em]"
              style={{ color: ink }}
            >
              TruPaid
            </span>
            <span
              className="mt-1 block text-[0.48rem] font-bold uppercase tracking-[0.24em]"
              style={{ color: invert ? "rgba(246,243,232,0.55)" : "rgba(10,53,42,0.5)" }}
            >
              Billing Services
            </span>
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span className={cn("flex items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt="TruPaid Billing Services"
        onError={() => setFailed(true)}
        className={cn("w-auto object-contain", compact ? "h-8 sm:h-9" : heights[size])}
        width={compact ? 721 : 1531}
        height={397}
        loading="eager"
      />
    </span>
  );
}
