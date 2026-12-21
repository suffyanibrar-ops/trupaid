import { NextResponse } from "next/server";
import { adminCookie, adminSessionMaxAge, allowLoginAttempt, isAdminAuthenticated, issueAdminSession, matchesPasscode } from "@/lib/admin-auth";

export async function GET() {
  return NextResponse.json({ ok: true, authenticated: await isAdminAuthenticated() });
}
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { passcode?: string; action?: string };
  const response = NextResponse.json({ ok: true, authenticated: false });
  if (body.action === "logout") {
    response.cookies.set(adminCookie, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0, secure: process.env.NODE_ENV === "production" });
    return response;
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allowLoginAttempt(ip)) return NextResponse.json({ ok: false, error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected || expected.length < 16 || !process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32) {
    return NextResponse.json({ ok: false, error: "Admin authentication is not configured. Set a strong passcode and session secret." }, { status: 503 });
  }
  if (typeof body.passcode !== "string" || !matchesPasscode(body.passcode, expected)) {
    return NextResponse.json({ ok: false, error: "Incorrect passcode." }, { status: 401 });
  }
  const success = NextResponse.json({ ok: true, authenticated: true });
  success.cookies.set(adminCookie, issueAdminSession(), { httpOnly: true, sameSite: "strict", path: "/", maxAge: adminSessionMaxAge, secure: process.env.NODE_ENV === "production" });
  return success;
}
