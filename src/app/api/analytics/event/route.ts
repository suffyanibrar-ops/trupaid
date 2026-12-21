import { rateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { events } from "@/db/schema";

/**
 * Conversion event endpoint (first-party, no personal data).
 *
 * Records successful user actions — CTA clicks, phone clicks, email clicks — so the
 * owner console can report real conversions rather than raw button impressions.
 * Anything unrecognised is stored as a custom event with a trimmed label.
 */
const allowed = new Set([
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

export async function POST(request: Request) {
  const limited = rateLimit(request, "events", 60, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      label?: string;
      path?: string;
    };

    const name = typeof body.name === "string" && allowed.has(body.name) ? body.name : "custom";
    const label = typeof body.label === "string" ? body.label.slice(0, 120) : null;
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : "/";

    await db.insert(events).values({ name, label, path });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[analytics/event] failed", error);
    // Never break the user journey because of analytics.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
