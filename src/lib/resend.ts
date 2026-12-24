import { createHmac, timingSafeEqual } from "node:crypto";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const emailAddress = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;

export type EmailResult = { ok: true; id: string } | { ok: false; reason: "not_configured" | "invalid_config" | "provider_error" };

/** Server-only Resend adapter. Never logs keys, recipient payloads, or provider response bodies. */
export async function sendTransactionalEmail(input: { to: string; subject: string; html: string; idempotencyKey: string }): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return { ok: false, reason: "not_configured" };
  if (!emailAddress.test(from) || !emailAddress.test(input.to) || !input.subject.trim() || !input.idempotencyKey || input.idempotencyKey.length > 200) return { ok: false, reason: "invalid_config" };
  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": input.idempotencyKey },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject.slice(0, 180), html: input.html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { ok: false, reason: "provider_error" };
    const result: unknown = await response.json();
    const id = result && typeof result === "object" && "id" in result && typeof result.id === "string" ? result.id : "";
    return id ? { ok: true, id } : { ok: false, reason: "provider_error" };
  } catch {
    return { ok: false, reason: "provider_error" };
  }
}

export function resendStatus() {
  return { configured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL), senderConfigured: Boolean(process.env.RESEND_FROM_EMAIL && emailAddress.test(process.env.RESEND_FROM_EMAIL)) };
}

/** Verify Resend's Svix webhook signature against the exact raw request body. */
export function verifyResendWebhook(rawBody: string, headers: { id: string | null; timestamp: string | null; signature: string | null }, secret = process.env.RESEND_WEBHOOK_SECRET) {
  if (!secret || !headers.id || !headers.timestamp || !headers.signature || !/^\d+$/.test(headers.timestamp)) return false;
  const age = Math.abs(Date.now() / 1000 - Number(headers.timestamp));
  if (age > 5 * 60) return false;
  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  if (!secretBytes.length) return false;
  const expected = createHmac("sha256", secretBytes).update(`${headers.id}.${headers.timestamp}.${rawBody}`).digest("base64");
  return headers.signature.split(" ").some((entry) => {
    const value = entry.replace(/^v1,/, "");
    const a = Buffer.from(value); const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

export function escapeEmailText(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}
