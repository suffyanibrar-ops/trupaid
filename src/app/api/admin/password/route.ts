import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookie, adminSessionMaxAge, hashAdminPassword, isAdminSessionValid, issueAdminSession, tokenAuthVersion, verifyAdminPassword, verifyAdminSession } from "@/lib/admin-auth";
import { isSameOriginRequest, isSecureRequest, readJsonObject } from "@/lib/request-validation";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, adminCredentials } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" && !isSecureRequest(request)) {
    return NextResponse.json({ ok: false, error: "Password changes require HTTPS. Open the secure website address and try again." }, { status: 426, headers: { "Cache-Control": "no-store" } });
  }
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await isAdminSessionValid())) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  const body = await readJsonObject(request, 4096);
  if (!body || typeof body.currentPassword !== "string" || typeof body.newPassword !== "string" || typeof body.confirmPassword !== "string") return NextResponse.json({ ok: false, error: "Enter your current password and the new password twice." }, { status: 400 });
  const newPassword = body.newPassword;
  if (newPassword !== body.confirmPassword) return NextResponse.json({ ok: false, error: "New password confirmation does not match." }, { status: 422 });
  if (newPassword.length < 12 || newPassword.length > 128 || !/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) return NextResponse.json({ ok: false, error: "Use 12–128 characters with uppercase, lowercase, a number and a symbol." }, { status: 422 });
  await ensureSchema();
  const [credential] = await db.select().from(adminCredentials).limit(1);
  if (!credential || !(await verifyAdminPassword(body.currentPassword, credential.passwordHash))) return NextResponse.json({ ok: false, error: "Current password is incorrect." }, { status: 401 });
  const token = (await cookies()).get(adminCookie)?.value;
  if (!verifyAdminSession(token) || tokenAuthVersion(token!) !== credential.authVersion) return NextResponse.json({ ok: false, error: "Session expired. Please log in again." }, { status: 401 });
  const nextVersion = credential.authVersion + 1;
  await db.transaction(async (tx) => {
    await tx.update(adminCredentials).set({ passwordHash: await hashAdminPassword(newPassword), mustChangePassword: false, authVersion: nextVersion, passwordChangedAt: new Date(), updatedAt: new Date() }).where(eq(adminCredentials.id, credential.id));
    await tx.insert(adminAuditLogs).values({ action: "admin.password_changed", entity: "admin_credentials", entityId: String(credential.id), details: "Password changed; prior session generation invalidated." });
  });
  const response = NextResponse.json({ ok: true, message: "Password updated. Other admin sessions have been invalidated." }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminCookie, issueAdminSession(nextVersion), { httpOnly: true, sameSite: "strict", path: "/", maxAge: adminSessionMaxAge, secure: isSecureRequest(request) });
  return response;
}
