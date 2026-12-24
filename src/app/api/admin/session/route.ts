import { NextResponse } from "next/server";
import { adminCookie, adminSessionMaxAge, isAdminSessionValid, issueAdminSession, revokeAdminSession, verifyAdminPassword } from "@/lib/admin-auth";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, adminCredentials } from "@/db/schema";
import { cookies } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOriginRequest, isSecureRequest, readJsonObject } from "@/lib/request-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminSessionValid();
  let mustChangePassword = false;
  if (authenticated) {
    await ensureSchema();
    const [credential] = await db.select({ mustChangePassword: adminCredentials.mustChangePassword }).from(adminCredentials).limit(1);
    mustChangePassword = credential?.mustChangePassword ?? false;
  }
  return NextResponse.json({ ok: true, authenticated, mustChangePassword }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" && !isSecureRequest(request)) {
    return NextResponse.json({ ok: false, error: "Admin login requires HTTPS. Open the secure website address and try again." }, { status: 426, headers: { "Cache-Control": "no-store" } });
  }
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "Expected a JSON request." }, { status: 415 });
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 2048) return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
  const body = await readJsonObject(request, 2048);
  if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });
  const input = body as { passcode?: unknown; action?: unknown };
  if (input.action === "logout") {
    const token = (await cookies()).get(adminCookie)?.value;
    let sessionInvalidated = false;
    try {
      sessionInvalidated = token ? await revokeAdminSession(token) : true;
    } catch {
      // Clear this browser's cookie regardless; production auth will fail closed
      // if revocation storage is unavailable.
    }
    const response = NextResponse.json(
      sessionInvalidated
        ? { ok: true, authenticated: false, sessionInvalidated: true }
        : { ok: false, authenticated: false, sessionInvalidated: false, error: "Server-side session revocation failed. This browser cookie was cleared, but copied tokens may remain valid until expiry; retry logout when the service is available." },
      { status: sessionInvalidated ? 200 : 503, headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(adminCookie, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0, secure: isSecureRequest(request) });
    return response;
  }
  if (input.action !== "login" || typeof input.passcode !== "string" || input.passcode.length > 256) {
    return NextResponse.json({ ok: false, error: "Invalid login request." }, { status: 422 });
  }
  const limited = await rateLimit(request, "admin-login", 5, 15 * 60_000);
  if (limited) return limited;
  if (!process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32) {
    return NextResponse.json({ ok: false, error: "Admin authentication is not configured." }, { status: 503 });
  }
  await ensureSchema();
  const [credential] = await db.select().from(adminCredentials).limit(1);
  if (!credential) return NextResponse.json({ ok: false, error: "Admin bootstrap is not configured for this empty database." }, { status: 503 });
  if (!(await verifyAdminPassword(input.passcode, credential.passwordHash))) {
    return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }
  await db.insert(adminAuditLogs).values({ action: "admin.login", entity: "admin_credentials", entityId: String(credential.id), details: credential.mustChangePassword ? "Bootstrap login; password change required." : "Password login." });
  const response = NextResponse.json({ ok: true, authenticated: true, mustChangePassword: credential.mustChangePassword }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminCookie, issueAdminSession(credential.authVersion), {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: adminSessionMaxAge,
    secure: isSecureRequest(request),
  });
  return response;
}
