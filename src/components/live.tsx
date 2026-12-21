"use client";

import { Radio } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

export type LiveEvent = {
  id: string;
  type: "paid" | "submitted" | "denial" | "posted" | "credentialed" | "audit";
  payer: string;
  specialty: string;
  amount: number;
  minutesAgo: number;
  message: string;
};

/**
 * Operational activity is intentionally not populated until a verified source is
 * connected. Never fall back to seeded financial or claim data in public UI.
 */
export function LiveActivityFeed({
  className,
  heading = "Revenue-desk activity",
  tone = "light",
}: {
  className?: string;
  limit?: number;
  tone?: "light" | "dark";
  heading?: string | null;
}) {
  const [available, setAvailable] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/live", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data: { available?: boolean } | null) => setAvailable(Boolean(data?.available)))
      .catch(() => setAvailable(false));
    return () => controller.abort();
  }, []);

  return (
    <div className={cn(
      "rounded-2xl border p-4",
      tone === "dark" ? "border-white/15 bg-white/[0.06]" : "border-line bg-paper/95 shadow-soft",
      className,
    )}>
      {heading ? <p className={cn("mb-3 flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em]", tone === "dark" ? "text-on-dark/70" : "text-faint")}>
        <Radio aria-hidden className="size-3" /> {heading}
      </p> : null}
      <p role="status" className={cn("text-sm leading-relaxed", tone === "dark" ? "text-on-dark/75" : "text-muted")}>
        {available ? "Live activity is available." : "Live operational activity is not connected. No live claims or payment figures are being shown."}
      </p>
    </div>
  );
}
