import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { emailNotifications, resendEvents } from "@/db/schema";
import { verifyResendWebhook } from "@/lib/resend";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const answer = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function readBoundedRaw(request: Request, maximum: number) {
  if (!request.body) return null;
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let total = 0;
  try {
    while (true) { const part = await reader.read(); if (part.done) break; total += part.value.byteLength; if (total > maximum) { await reader.cancel(); return null; } chunks.push(part.value); }
    const bytes = new Uint8Array(total); let offset = 0; for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch { return null; } finally { reader.releaseLock(); }
}
export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length") ?? 0); if (size > 65_536) return answer({ ok: false, error: "Webhook payload too large." }, 413);
  const raw = await readBoundedRaw(request, 65_536); if (raw === null) return answer({ ok: false, error: "Invalid or oversized payload." }, 400);
  const headers = { id: request.headers.get("svix-id"), timestamp: request.headers.get("svix-timestamp"), signature: request.headers.get("svix-signature") };
  if (!verifyResendWebhook(raw, headers)) return answer({ ok: false, error: "Invalid webhook signature." }, 401);
  let event: { type?: unknown; data?: { email_id?: unknown } };
  try { event = JSON.parse(raw) as typeof event; } catch { return answer({ ok: false, error: "Invalid event payload." }, 400); }
  if (typeof event.type !== "string" || event.type.length > 120) return answer({ ok: false, error: "Invalid event type." }, 400);
  const providerId = typeof event.data?.email_id === "string" && event.data.email_id.length <= 200 ? event.data.email_id : null;
  await ensureSchema();
  const outcome = await db.transaction(async (tx) => {
    const [inserted] = await tx.insert(resendEvents).values({ eventId: headers.id!, eventType: event.type as string, providerId }).onConflictDoNothing().returning({ eventId: resendEvents.eventId });
    if (!inserted) return "duplicate" as const;
    if (providerId) {
      const statusByType: Record<string, string> = { "email.delivered": "delivered", "email.bounced": "bounced", "email.complained": "complained", "email.delivery_delayed": "delayed", "email.failed": "delivery_failed" };
      const status = statusByType[event.type as string];
      if (status) await tx.update(emailNotifications).set({ status, updatedAt: new Date(), lastError: status === "delivered" ? null : status }).where(and(eq(emailNotifications.providerId, providerId), inArray(emailNotifications.status, ["accepted", "sending"])));
    }
    return "recorded" as const;
  });
  return outcome === "duplicate" ? answer({ ok: true, duplicate: true }) : answer({ ok: true, recorded: true });
}
