import { rateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { pageViews } from "@/db/schema";

function deviceFromUserAgent(userAgent: string | null) {
  if (!userAgent) return "desktop";
  if (/iPad|Tablet/i.test(userAgent)) return "tablet";
  if (/Mobi|Android|iPhone/i.test(userAgent)) return "mobile";
  return "desktop";
}

export async function POST(request: Request) {
  const limited = rateLimit(request, "pageviews", 120, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = (await request.json().catch(() => ({}))) as { path?: string; referrer?: string };
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 300) : "/";

    let referrer: string | null = null;
    const rawReferrer = body.referrer ?? request.headers.get("referer") ?? "";
    if (rawReferrer) {
      try {
        const host = new URL(rawReferrer).hostname.replace(/^www\./, "");
        referrer = host && !host.includes("localhost") && !host.includes("127.0.0.1") ? host.slice(0, 200) : null;
      } catch {
        referrer = null;
      }
    }

    await db.insert(pageViews).values({
      path,
      referrer,
      device: deviceFromUserAgent(request.headers.get("user-agent")),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[analytics] track failed", error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
