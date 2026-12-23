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
export function Photo({
  className,
  alt,
  tone = "light",
  src,
  style,
  objectPosition,
  aspectRatio,
  loading = "lazy",
  decoding = "async",
  ...props
}: PhotoProps & { objectPosition?: React.CSSProperties["objectPosition"]; aspectRatio?: string }) {
  const imageStyle: React.CSSProperties = {
    ...style,
    ...(objectPosition ? { objectPosition } : {}),
    ...(aspectRatio ? { aspectRatio } : {}),
  };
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
        {...(typeof alt === "string" && alt && props["aria-hidden"] !== true
          ? { role: "img" as const, "aria-label": alt }
          : { "aria-hidden": true as const })}
        className={cn(
          "flex items-center justify-center",
          tone === "dark" ? "gradient-ink" : "mesh-soft",
          className,
        )}
        style={imageStyle}
      >
        <svg viewBox="0 0 120 48" className={cn("h-8 w-auto opacity-45", tone === "dark" ? "text-white" : "text-brand-blue")} aria-hidden>
          <path d="M14 18h44M36 18v20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M62 30h8l5-9 6 16 5-7h10"
            fill="none"
            stroke="var(--c-brand-orange)"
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
      style={imageStyle}
      loading={loading}
      decoding={decoding}
      onError={() => setStage(stage === "local" && fallbackSrc ? "remote" : "panel")}
    />
  );
}
