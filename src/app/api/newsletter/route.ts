import { isSameOriginRequest, readJsonObject } from "@/lib/request-validation";
import { rateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { subscribers } from "@/db/schema";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  if (request.headers.get("origin") && !isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  }
  const limited = await rateLimit(request, "newsletter", 5, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = await readJsonObject(request, 2048);
    if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 200 || !emailPattern.test(email)) {
      return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 422 });
    }
    await db
      .insert(subscribers)
      .values({ email, source: typeof body.source === "string" && body.source.length <= 60 ? body.source : "footer" })
      .onConflictDoNothing({ target: subscribers.email });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[newsletter] failed", error);
    return NextResponse.json({ ok: false, error: "Subscription failed. Please try again." }, { status: 500 });
  }
}
