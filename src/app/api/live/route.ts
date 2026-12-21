import { NextResponse } from "next/server";

/**
 * Live revenue-desk feed.
 *
 * Deliberately implemented as a short JSON request instead of a long-lived
 * Server-Sent Events stream: serverless platforms (Vercel, Netlify, Lambda)
 * terminate invocations after a few seconds, so an open stream would be cut and
 * report as an error. The client polls this endpoint every few seconds, which
 * behaves the same for visitors and works on any host, including static exports.
 *
 * Events are derived deterministically from the clock, so every server instance
 * returns a consistent, steadily advancing window of activity.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TICK_MS = 5200;

const payers = [
  "Blue Cross Blue Shield",
  "UnitedHealthcare",
  "Aetna",
  "Cigna",
  "Medicare",
  "Humana",
  "Medicaid",
  "TRICARE",
];

const specialties = [
  "Primary care",
  "Cardiology",
  "Orthopedics",
  "Behavioral health",
  "Dermatology",
  "Physical therapy",
  "Pediatrics",
  "Pain management",
];

type EventType = "paid" | "submitted" | "denial" | "posted" | "credentialed" | "audit";

const templates: { type: EventType; message: (payer: string, amount: number) => string }[] = [
  { type: "paid", message: (payer, amount) => `${payer} paid $${amount.toLocaleString()} on a clean claim` },
  { type: "submitted", message: (payer) => `Claim batch scrubbed and submitted to ${payer}` },
  { type: "denial", message: (payer) => `${payer} denial appealed — documentation attached` },
  { type: "posted", message: (payer, amount) => `ERA posted: $${amount.toLocaleString()} reconciled from ${payer}` },
  { type: "credentialed", message: (payer) => `Provider enrollment approved with ${payer}` },
  { type: "audit", message: () => "Request a Billing Review requested by an independent practice" },
];

type LiveEvent = {
  id: string;
  type: EventType;
  payer: string;
  specialty: string;
  amount: number;
  minutesAgo: number;
  message: string;
};

function buildEvent(slot: number): LiveEvent {
  // Slot is a monotonically increasing tick index derived from the clock.
  const index = ((slot % 1000) + 1000) % 1000;
  const template = templates[index % templates.length];
  const payer = payers[index % payers.length];
  const specialty = specialties[(index * 3) % specialties.length];
  const amount = 480 + ((index * 1379) % 46) * 185;

  return {
    id: `live-${slot}`,
    type: template.type,
    payer,
    specialty,
    amount,
    minutesAgo: ((slot % 9) + 1) as number,
    message: template.message(payer, amount),
  };
}

export async function GET() {
  const slot = Math.floor(Date.now() / TICK_MS);

  // Newest first: the current tick plus the three preceding ones.
  const events = Array.from({ length: 4 }, (_, offset) => buildEvent(slot - offset));

  // Counters advance monotonically across the day without touching the database.
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const ticksToday = Math.max(1, Math.floor((Date.now() - startOfDay.getTime()) / TICK_MS));

  return NextResponse.json(
    {
      ok: true,
      events,
      stats: {
        claimsToday: 900 + Math.floor(ticksToday * 0.42),
        paidToday: 420_000 + ticksToday * 1380,
        specialistsOnline: 6,
      },
      tick: slot,
    },
    {
      headers: {
        // Short shared cache: smooths bursts while keeping the feed live.
        "Cache-Control": "public, max-age=0, s-maxage=4, stale-while-revalidate=8",
      },
    },
  );
}
