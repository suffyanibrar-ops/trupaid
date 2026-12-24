import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isSameOriginRequest, readJsonObject } from "@/lib/request-validation";
import { resendStatus } from "@/lib/resend";
import { deliverLoggedEmail, retryLoggedEmail } from "@/lib/resend-queue";
import { rateLimit } from "@/lib/rate-limit";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, emailNotifications } from "@/db/schema";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };
export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401, headers: noStore });
  await ensureSchema();
  const notifications = await db.select({ id: emailNotifications.id, kind: emailNotifications.kind, recipient: emailNotifications.recipient, status: emailNotifications.status, attempts: emailNotifications.attempts, lastError: emailNotifications.lastError, providerId: emailNotifications.providerId, updatedAt: emailNotifications.updatedAt }).from(emailNotifications).orderBy(desc(emailNotifications.updatedAt)).limit(50);
  return NextResponse.json({ ok: true, email: resendStatus(), notifications }, { headers: noStore });
}
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403, headers: noStore });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401, headers: noStore });
  const body = await readJsonObject(request, 2048);
  if (body?.action === "retry") {
    const id = Number(body.id);
    if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ ok: false, error: "Valid notification ID required." }, { status: 422, headers: noStore });
    const limited = await rateLimit(request, "admin-email-retry", 5, 60 * 60_000); if (limited) return limited;
    const result = await retryLoggedEmail(id);
    await db.insert(adminAuditLogs).values({ action: "email.retry", entity: "email_notification", entityId: String(id), details: result.ok ? "Retry accepted by provider." : `Retry not accepted (${result.reason}).` });
    return result.ok ? NextResponse.json({ ok: true, status: result.status }, { headers: noStore }) : NextResponse.json({ ok: false, error: "Notification is not retryable or the provider did not accept it." }, { status: 409, headers: noStore });
  }
  const limited = await rateLimit(request, "admin-email-test", 3, 60 * 60_000); if (limited) return limited;
  const to = typeof body?.to === "string" ? body.to.trim() : "";
  if (!to || to.length > 254 || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(to)) return NextResponse.json({ ok: false, error: "Enter a valid test recipient email." }, { status: 422, headers: noStore });
  if (!resendStatus().configured) return NextResponse.json({ ok: false, configured: false, error: "Resend is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL on the server." }, { status: 503, headers: noStore });
  const result = await deliverLoggedEmail({ idempotencyKey: `admin-email-test-${crypto.randomUUID()}`, kind: "admin_test", to, subject: "TruPaid email delivery test", html: "<p>Resend accepted the TruPaid email test for provider delivery.</p>" });
  await db.insert(adminAuditLogs).values({ action: "email.test", entity: "email", details: result.ok ? "Resend accepted test message." : `Resend test failed (${result.reason}).` });
  return result.ok ? NextResponse.json({ ok: true, message: "Resend accepted the message; delivery status updates when a signed webhook arrives.", status: result.status, providerId: result.providerId }, { headers: noStore }) : NextResponse.json({ ok: false, error: "Resend could not accept the test message. Check provider configuration." }, { status: 502, headers: noStore });
}
