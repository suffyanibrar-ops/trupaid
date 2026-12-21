import { NextResponse } from "next/server";
import { checkDatabaseReadiness } from "@/db/readiness";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Readiness differs from liveness: only report ready after migrations are present. */
export async function GET() {
  try {
    const result = await checkDatabaseReadiness();
    return NextResponse.json(
      { ok: result.ready, status: result.ready ? "ready" : "not-ready", missing: result.missing },
      { status: result.ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, status: "not-ready", error: "Database is unavailable or schema verification failed." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
