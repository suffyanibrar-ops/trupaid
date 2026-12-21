"use client";

import * as React from "react";
import { remoteFallback } from "@/lib/assets";
import { cn } from "@/lib/utils";

type PhotoProps = React.ComponentProps<"img"> & {
  /** Gradient shown if neither the local file nor the remote fallback loads. */
  tone?: "light" | "dark";
};

/**
 * Image element with a three-step fallback chain:
 *   1. the local file in /public          (fast, no third-party request)
 *   2. the remote URL from the asset map  (survives a binary-less download)
 *   3. a branded gradient panel           (never a broken-image icon)
 */
export function Photo({ className, alt, tone = "light", src, ...props }: PhotoProps) {
  const fallbackSrc = React.useMemo(() => remoteFallback(typeof src === "string" ? src : undefined), [src]);
  const [stage, setStage] = React.useState<"local" | "remote" | "panel">("local");
  const [trackedSrc, setTrackedSrc] = React.useState(src);

  // Reset when the requested source changes (route transitions, CMS content).
  if (trackedSrc !== src) {
    setTrackedSrc(src);
    setStage("local");
  }

  const currentSrc = stage === "local" ? src : stage === "remote" ? fallbackSrc : undefined;

  if (stage === "panel" || !currentSrc) {
    return (
      <div
        role="img"
        aria-label={typeof alt === "string" && alt ? alt : undefined}
        className={cn(
          "flex items-center justify-center",
          tone === "dark"
            ? "bg-[radial-gradient(120%_120%_at_20%_0%,#0d4a37_0%,#08281f_55%,#05150f_100%)]"
            : "bg-[radial-gradient(120%_120%_at_20%_0%,#eaf3ec_0%,#d9f0e4_45%,#f6f3e9_100%)]",
          className,
        )}
      >
        <svg viewBox="0 0 120 48" className="h-8 w-auto opacity-45" aria-hidden>
          <path d="M14 18h44M36 18v20" stroke={tone === "dark" ? "#d9f0e4" : "#0c4031"} strokeWidth="4" strokeLinecap="round" />
          <path
            d="M62 30h8l5-9 6 16 5-7h10"
            fill="none"
            stroke={tone === "dark" ? "#c2a468" : "#178168"}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={currentSrc}
      alt={alt}
      className={className}
      onError={() => setStage(stage === "local" && fallbackSrc ? "remote" : "panel")}
    />
  );
}
