/**
 * Client-side conversion event tracking.
 *
 * Sends an event name + short label only. Never names, emails, phone numbers,
 * practice names, form contents or anything patient-related.
 */
const ALLOWED = new Set([
  "cta_click",
  "phone_click",
  "email_click",
  "nav_click",
  "calculator_email",
  "patient_lookup",
  "newsletter_signup",
  "faq_open",
  "exit_intent_first_shown",
  "exit_intent_first_dismissed",
  "exit_intent_first_cta_clicked",
  "exit_intent_second_shown",
  "exit_intent_second_dismissed",
  "exit_intent_second_cta_clicked",
  "billing_calculator_started",
  "billing_calculator_completed",
  "service_tab_selected",
  "consultation_cta_clicked",
  "billing_review_submitted",
  "comparison_tab_selected",
]);

export function trackEvent(name: string, label?: string) {
  if (typeof window === "undefined") return;
  if (!ALLOWED.has(name)) {
    if (process.env.NODE_ENV !== "production") console.warn(`[track] "${name}" is not on the allow-list`);
    return;
  }
  const payload = JSON.stringify({
    name,
    label: (label ?? "").slice(0, 120),
    path: window.location.pathname,
  });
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
  }).catch(() => {
    /* analytics must never break the journey */
  });
}

/** Fired when a lead form is stored successfully; suppresses exit offers. */
export function markConverted() {
  try {
    window.sessionStorage.setItem("tp-exit-converted", "1");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("tp:converted"));
}
