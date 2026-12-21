import { rateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { subscribers } from "@/db/schema";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const limited = rateLimit(request, "newsletter", 5, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = (await request.json()) as { email?: string; source?: string };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!emailPattern.test(email)) {
      return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 422 });
    }
    await db
      .insert(subscribers)
      .values({ email, source: body.source?.slice(0, 60) || "footer" })
      .onConflictDoNothing({ target: subscribers.email });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[newsletter] failed", error);
    return NextResponse.json({ ok: false, error: "Subscription failed. Please try again." }, { status: 500 });
  }
}
