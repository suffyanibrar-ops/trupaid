"use client";

import { usePathname } from "next/navigation";
import * as React from "react";

/**
 * First-party, cookie-free analytics.
 *
 * 1. Page views — path, device class and referrer host only.
 * 2. Conversion events — delegated click tracking on `tel:` links, `mailto:` links
 *    and the primary CTA journeys. Tracking runs on the click, but only the server
 *    records a `lead_submitted` conversion when a form is actually stored.
 *
 * No personal data, no patient data, no cookies. The `/admin` area is excluded.
 */
const trackedJourneys: Record<string, string> = {
  "/request-billing-review": "cta_click",
  "/request-consultation": "cta_click",
  "/contact": "cta_click",
};

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPath = React.useRef<string | null>(null);

  /* ---------------------------------------------------------------- page views */
  React.useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    const payload = JSON.stringify({ path: pathname, referrer: document.referrer || null });
    const timer = setTimeout(() => {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/analytics/track", new Blob([payload], { type: "application/json" }));
        return;
      }
      void fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }, 800);

    return () => clearTimeout(timer);
  }, [pathname]);

  /* ---------------------------------------------------------------- click events */
  React.useEffect(() => {
    if (typeof document === "undefined") return;

    const send = (name: string, label: string) => {
      const payload = JSON.stringify({ name, label: label.slice(0, 120), path: window.location.pathname });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/analytics/event", new Blob([payload], { type: "application/json" }));
          return;
        }
      } catch {
        /* fall through to fetch */
      }
      void fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    };

    const onClick = (event: MouseEvent) => {
      if (window.location.pathname.startsWith("/admin")) return;
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      const label = (anchor.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);

      if (href.startsWith("tel:")) {
        send("phone_click", href.replace("tel:", ""));
        return;
      }
      if (href.startsWith("mailto:")) {
        send("email_click", href.replace("mailto:", ""));
        return;
      }
      const journey = trackedJourneys[href.split("#")[0].split("?")[0]];
      if (journey) send(journey, label || href);
    };

    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
