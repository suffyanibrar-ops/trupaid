"use client";

import { ExternalLink, MapPin, Navigation } from "lucide-react";
import * as React from "react";
import { mapDirectionsUrl, mapEmbedUrl, offices } from "@/lib/company";
import { cn } from "@/lib/utils";

/**
 * Google Map embed (no API key required).
 *
 * The iframe is only mounted once the block scrolls into view — that keeps the
 * third-party request off the critical path. If the embed is blocked (for
 * example by a strict privacy extension), a static panel with directions still
 * gives visitors what they need.
 */
export function OfficeMap({ className, height = 380 }: { className?: string; height?: number }) {
  const [visible, setVisible] = React.useState(false);
  const [blocked, setBlocked] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const office = offices[0];

  React.useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;

    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-paper shadow-soft", className)}>
      <div ref={ref} className="relative" style={{ height }}>
        {visible && !blocked ? (
          <iframe
            title={`Google Map showing ${office.name}`}
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            onError={() => setBlocked(true)}
            className="absolute inset-0 h-full w-full border-0"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_120%_at_20%_0%,#eaf3ec_0%,#d9f0e4_50%,#f6f3e9_100%)]">
            <div className="max-w-xs px-6 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-paper text-evergreen shadow-soft">
                <MapPin className="size-5" />
              </span>
              <p className="mt-3 text-[0.9rem] font-semibold text-heading">{office.name}</p>
              <p className="mt-1 text-[0.8rem] leading-relaxed text-muted">
                {office.street}
                <br />
                {office.city}, {office.region} {office.postalCode}
              </p>
              <a
                href={mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-evergreen underline-offset-4 hover:underline"
              >
                <Navigation className="size-3.5" /> Open in Google Maps
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="flex items-center gap-2 text-[0.76rem] text-muted">
          <MapPin className="size-3.5 text-evergreen" />
          {office.street}, {office.city}, {office.region} {office.postalCode}
        </p>
        <a
          href={mapDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.72rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-evergreen"
        >
          <ExternalLink className="size-3" /> Get directions
        </a>
      </div>
    </div>
  );
}
