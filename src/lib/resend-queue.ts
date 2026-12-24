import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { emailNotifications } from "@/db/schema";
import { sendTransactionalEmail } from "@/lib/resend";
export async function deliverLoggedEmail(input: { idempotencyKey: string; kind: string; to: string; subject: string; html: string }) {
  await ensureSchema();
  await db.insert(emailNotifications).values({ idempotencyKey: input.idempotencyKey, kind: input.kind, recipient: input.to, subject: input.subject, html: input.html, status: "queued" }).onConflictDoNothing({ target: emailNotifications.idempotencyKey });
  const [existing] = await db.select().from(emailNotifications).where(eq(emailNotifications.idempotencyKey, input.idempotencyKey)).limit(1);
  if (!existing) return { ok: false as const, status: "failed", reason: "record_unavailable" };
  if (["accepted", "delivered"].includes(existing.status)) return { ok: true as const, status: existing.status, providerId: existing.providerId };
  if (existing.status === "sending") {
    if (Date.now() - existing.updatedAt.getTime() < 120_000) return { ok: false as const, status: "sending", reason: "already_in_progress" };
    const [recovered] = await db.update(emailNotifications).set({ status: "failed", lastError: "stale_send_recovered", updatedAt: new Date() }).where(and(eq(emailNotifications.id, existing.id), eq(emailNotifications.status, "sending"), eq(emailNotifications.updatedAt, existing.updatedAt))).returning({ id: emailNotifications.id });
    if (!recovered) return { ok: false as const, status: "sending", reason: "already_in_progress" };
    return deliverLoggedEmail(input);
  }
  if (existing.attempts >= 5) return { ok: false as const, status: "failed", reason: "attempt_limit" };
  const [claim] = await db.update(emailNotifications).set({ status: "sending", attempts: existing.attempts + 1, lastError: null, updatedAt: new Date() }).where(and(eq(emailNotifications.id, existing.id), inArray(emailNotifications.status, ["queued", "failed"]), eq(emailNotifications.attempts, existing.attempts))).returning({ id: emailNotifications.id });
  if (!claim) return { ok: false as const, status: "sending", reason: "already_in_progress" };
  const result = await sendTransactionalEmail({ to: input.to, subject: input.subject, html: input.html, idempotencyKey: input.idempotencyKey });
  if (result.ok) {
    await db.update(emailNotifications).set({ status: "accepted", providerId: result.id, lastError: null, updatedAt: new Date() }).where(and(eq(emailNotifications.id, existing.id), eq(emailNotifications.status, "sending")));
    return { ok: true as const, status: "accepted", providerId: result.id };
  }
  await db.update(emailNotifications).set({ status: "failed", lastError: result.reason, updatedAt: new Date() }).where(eq(emailNotifications.id, existing.id));
  return { ok: false as const, status: "failed", reason: result.reason };
}
export async function retryLoggedEmail(id: number) {
  await ensureSchema();
  const [row] = await db.select().from(emailNotifications).where(eq(emailNotifications.id, id)).limit(1);
  if (!row || row.status !== "failed" || row.attempts >= 5) return { ok: false as const, reason: "not_retryable" };
  return deliverLoggedEmail({ idempotencyKey: row.idempotencyKey, kind: row.kind, to: row.recipient, subject: row.subject, html: row.html });
}
