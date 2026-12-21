import { NextResponse } from "next/server";

/**
 * No operational system is currently connected to this endpoint. Return an
 * explicit empty state rather than synthetic claims, payment, payer or staffing
 * activity that could be mistaken for actual business performance.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    { ok: true, available: false, events: [], stats: null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
