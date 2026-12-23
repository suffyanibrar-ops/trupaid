"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  invert?: boolean;
  compact?: boolean;
  className?: string;
  size?: "md" | "lg";
};

/** Official TruPaid artwork with preserved monochrome assets as load fallbacks. */
export function Logo({ invert = false, compact = false, className, size = "md" }: LogoProps) {
  const [failed, setFailed] = React.useState(false);

  const imgSrc = compact
    ? invert
      ? "/brand/mark-white.png"
      : "/brand/mark-dark.png"
    : invert
      ? "/brand/trupaid-logo-white.png"
      : "/brand/trupaid-logo-official.png";
  const fallbackSrc = compact
    ? invert
      ? "/brand/mark-white.png"
      : "/brand/mark-dark.png"
    : invert
      ? "/brand/trupaid-logo-white.png"
      : "/brand/trupaid-logo-dark.png";

  const heights = { md: "h-8 sm:h-9", lg: "h-11 sm:h-12" } as const;

  return (
    <span className={cn("flex items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={failed ? fallbackSrc : imgSrc}
        alt="TruPaid Billing Services"
        onError={(event) => {
          if (failed) event.currentTarget.hidden = true;
          else setFailed(true);
        }}
        className={cn("w-auto object-contain", compact ? "h-8 sm:h-9" : heights[size])}
        width={compact ? 721 : 1531}
        height={397}
        loading="eager"
      />
    </span>
  );
}
