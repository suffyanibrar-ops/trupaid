import { NextResponse } from "next/server";
import { and, eq, gte } from "drizzle-orm";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonObject } from "@/lib/request-validation";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { leads } from "@/db/schema";
import { bookAppointment, getOpenAppointmentSlots } from "@/lib/appointment-service";
import { deliverLoggedEmail } from "@/lib/resend-queue";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const out = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const system = `You are TruPaid Billing's administrative-services receptionist. Explain only general company services. Never provide medical advice or handle patient-specific accounts, claims, records, or PHI. Do not request sensitive health information. If health/patient information is offered, stop and direct them to the patient helpdesk. Use availability search only when asked. You may submit a booking only after the user clearly asks to book a listed slot; the booking tool performs the actual transaction. Never state a booking is confirmed unless its tool result explicitly says success. Human follow-up tool requires the user's explicit contact consent and supplied name/email. Do not invent business hours, pricing, integrations, guarantees, credentials, or results. If uncertain, offer +1 860-781-9987 or info@trupaidbilling.com.`;
const tools = [
  { type: "function", function: { name: "check_open_appointment_times", description: "Read future open appointment slots. Does not book.", parameters: { type: "object", properties: { appointment_type_id: { type: "integer" } }, required: ["appointment_type_id"], additionalProperties: false } } },
  { type: "function", function: { name: "book_appointment", description: "Book a slot only after the user expressly asks to book it. The server rechecks availability transactionally.", parameters: { type: "object", properties: { appointment_type_id: { type: "integer" }, starts_at: { type: "string" } }, required: ["appointment_type_id", "starts_at"], additionalProperties: false } } },
  { type: "function", function: { name: "request_human_follow_up", description: "Create a minimal service lead only when the visitor checked the contact-consent box and provided name/email.", parameters: { type: "object", properties: { full_name: { type: "string" }, email: { type: "string" } }, required: ["full_name", "email"], additionalProperties: false } } },
];
type ToolCall = { id: string; type?: string; function: { name: string; arguments: string } };
type ChatResponse = { choices?: { message?: { role?: string; content?: string | null; tool_calls?: ToolCall[] } }[] };
function likelySensitive(text: string) {
  return /(?:\b(?:SSN|social security|date of birth|DOB|medical record|patient account|member ID|subscriber ID|claim number|diagnosis|medication|medical history|symptom|prescription)\b|\b(?:my|this|a|the)\s+(?:patient|member|client)\b|\b(?:patient|member)\s+(?:claim|account|record|name|id)\b|\b\d{3}-\d{2}-\d{4}\b|\b\d{9}\b)/i.test(text);
}
async function executeTool(call: ToolCall, body: Record<string, unknown>, text: string) {
  let args: Record<string, unknown>;
  try { const parsed: unknown = JSON.parse(call.function.arguments); if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { result: { ok: false, error: "Invalid arguments." }, action: null }; args = parsed as Record<string, unknown>; } catch { return { result: { ok: false, error: "Invalid arguments." }, action: null }; }
  if (call.function.name === "check_open_appointment_times") {
    if (!Number.isSafeInteger(args.appointment_type_id) || Number(args.appointment_type_id) < 1) return { result: { ok: false, error: "Invalid appointment type." }, action: null };
    const info = await getOpenAppointmentSlots(); const slots = info.slots.filter((slot) => slot.appointmentTypeId === Number(args.appointment_type_id)).slice(0, 10);
    return { result: { ok: true, configured: info.configured, timezone: info.timezone, appointmentType: info.appointmentTypes.find((item) => item.id === Number(args.appointment_type_id))?.name ?? null, slots }, action: { type: "availability", appointmentTypeId: Number(args.appointment_type_id), appointmentType: info.appointmentTypes.find((item) => item.id === Number(args.appointment_type_id))?.name ?? "Appointment", timezone: info.timezone, slots } };
  }
  if (call.function.name === "book_appointment") {
    if (!/\b(book|reserve|schedule|set up)\b/i.test(text) || body.bookingConsent !== true) return { result: { ok: false, error: "Booking requires the visitor to explicitly confirm the selected slot. Do not state it is booked." }, action: null };
    const selection = body.selectedAppointment && typeof body.selectedAppointment === "object" ? body.selectedAppointment as { appointmentTypeId?: unknown; startsAt?: unknown } : null;
    const appointmentTypeId = Number(selection?.appointmentTypeId); const startsAt = typeof selection?.startsAt === "string" ? selection.startsAt : "";
    const fullName = typeof body.bookingName === "string" ? body.bookingName.trim().slice(0, 160) : ""; const email = typeof body.bookingEmail === "string" ? body.bookingEmail.trim().toLowerCase() : "";
    if (!fullName || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || !Number.isSafeInteger(appointmentTypeId) || appointmentTypeId < 1 || appointmentTypeId !== Number(args.appointment_type_id) || startsAt !== args.starts_at || !text.includes(startsAt)) return { result: { ok: false, error: "Missing or mismatched user-confirmed booking details. Ask the visitor to choose and confirm one of the displayed times." }, action: null };
    const exposed = await getOpenAppointmentSlots({ days: 14, maxSlots: 1000 });
    if (!exposed.slots.some((slot) => slot.appointmentTypeId === appointmentTypeId && slot.startsAt === startsAt)) return { result: { ok: false, error: "That exact time is no longer available. Show updated availability; do not claim it is booked." }, action: { type: "appointment", status: "conflict" } };
    const saved = await bookAppointment({ appointmentTypeId, startsAt, fullName, email, source: "assistant" });
    if (saved.ok) return { result: { ok: true, confirmed: true, appointmentId: saved.appointmentId, startsAt: saved.startsAt, timezone: saved.timezone }, action: { type: "appointment", status: "booked", startsAt: saved.startsAt, timezone: saved.timezone } };
    return { result: { ok: false, confirmed: false, error: saved.reason === "conflict" ? "That slot was just taken. Show updated availability; do not claim it is booked." : "Booking could not be saved. Direct the visitor to the booking page or human contact." }, action: { type: "appointment", status: saved.reason === "conflict" ? "conflict" : "failed" } };
  }
  if (call.function.name === "request_human_follow_up") {
    if (body.contactConsent !== true || !/\b(contact|call|email|follow\s?up|reach out|speak|talk to)\b/i.test(text)) return { result: { ok: false, error: "Human follow-up requires an explicit request and the visitor's consent form." }, action: null };
    const fullName = typeof body.contactName === "string" ? body.contactName.trim().slice(0, 160) : ""; const email = typeof body.contactEmail === "string" ? body.contactEmail.trim().toLowerCase() : "";
    if (!fullName || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || email.length > 254) return { result: { ok: false, error: "A valid name and email are required in the consent form." }, action: null };
    await ensureSchema();
    const duplicate = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.email, email), eq(leads.source, "assistant"), gte(leads.createdAt, new Date(Date.now() - 10 * 60_000)))).limit(1);
    if (duplicate[0]) return { result: { ok: true, received: true, duplicate: true }, action: { type: "follow_up", status: "received" } };
    const [lead] = await db.insert(leads).values({ fullName, email, intent: "general", source: "assistant", message: null }).returning({ id: leads.id });
    if (!lead) return { result: { ok: false, error: "Could not save follow-up." }, action: { type: "follow_up", status: "failed" } };
    const notificationTo = process.env.RESEND_NOTIFICATION_EMAIL?.trim();
    if (notificationTo) {
      try { await deliverLoggedEmail({ idempotencyKey: `lead-notification-${lead.id}`, kind: "assistant_lead_notification", to: notificationTo, subject: "New TruPaid receptionist follow-up", html: `<p>A visitor requested a human follow-up.</p><p>Record ID: ${lead.id}</p><p>Review it securely in the admin console.</p>` }); }
      catch { console.warn("[assistant] follow-up notice could not be queued"); }
    }
    return { result: { ok: true, received: true }, action: { type: "follow_up", status: "received" } };
  }
  return { result: { ok: false, error: "Unsupported operation." }, action: null };
}
export async function POST(request: Request) {
  const limited = await rateLimit(request, "assistant", 12, 60_000); if (limited) return limited;
  const body = await readJsonObject(request, 12_000); const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 16 || messages.some((m) => !m || typeof m !== "object" || !["user", "assistant"].includes(String((m as { role?: unknown }).role)) || typeof (m as { content?: unknown }).content !== "string" || String((m as { content: string }).content).length > 1800)) return out({ ok: false, error: "Conversation is invalid or too long." }, 422);
  const safeMessages = messages.map((m) => ({ role: (m as {role:string}).role, content: (m as {content:string}).content })); const conversationText = safeMessages.map((m) => m.content).join(" ");
  if (likelySensitive(conversationText)) return out({ ok: false, error: "Please do not share patient or sensitive health information here. This assistant cannot help with an individual patient, claim or account. Use the patient helpdesk for billing questions." }, 422);
  if (!process.env.DEEPSEEK_API_KEY) return out({ ok: false, configured: false, error: "The virtual receptionist is not configured. Please call +1 860-781-9987 or use the contact form." }, 503);
  const base = { model: process.env.DEEPSEEK_MODEL || "deepseek-chat", temperature: 0.2, max_tokens: 700 };
  try {
    let response = await fetch("https://api.deepseek.com/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ ...base, messages: [{ role: "system", content: system }, ...safeMessages], tools, tool_choice: "auto" }), signal: AbortSignal.timeout(20_000) });
    if (!response.ok) return out({ ok: false, error: "The receptionist is temporarily unavailable. Please use the contact form." }, 502);
    let data = await response.json() as ChatResponse; const assistant = data.choices?.[0]?.message; const calls = (assistant?.tool_calls ?? []).slice(0, 3); const actions: unknown[] = []; let completedBooking = false; let confirmedFollowup = false;
    if (calls.length) {
      const results = [];
      for (const call of calls) { const executed = await executeTool(call, body ?? {}, conversationText); if (executed.action) actions.push(executed.action); results.push({ tool_call_id: call.id, role: "tool", content: JSON.stringify(executed.result) }); }
      completedBooking = actions.some((action) => (action as {type?:string;status?:string}).type === "appointment" && (action as {status?:string}).status === "booked");
      confirmedFollowup = actions.some((action) => (action as {type?:string;status?:string}).type === "follow_up" && (action as {status?:string}).status === "received");
      try {
        response = await fetch("https://api.deepseek.com/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ ...base, messages: [{ role: "system", content: system }, ...safeMessages, { role: "assistant", content: assistant?.content ?? null, tool_calls: calls }, ...results], tools }), signal: AbortSignal.timeout(20_000) });
        if (response.ok) data = await response.json() as ChatResponse;
        else if (!completedBooking && !confirmedFollowup) return out({ ok: false, error: "The receptionist is temporarily unavailable." }, 502);
      } catch { if (!completedBooking && !confirmedFollowup) return out({ ok: false, error: "The receptionist is temporarily unavailable." }, 502); }
    }
    let message = data.choices?.[0]?.message?.content;
    if (typeof message !== "string" || !message.trim()) message = "I can help with general TruPaid service information. For appointment availability, use our appointment page.";
    if (completedBooking) message = "Your appointment was successfully booked. A confirmation detail is shown below; contact us if you need to make a change.";
    else if (actions.some((action) => (action as {type?:string;status?:string}).type === "appointment" && (action as {status?:string}).status === "conflict")) message = "That time was no longer available, so no appointment was booked. Please choose another available time.";
    else if (body?.bookingConsent === true) message = "I could not confirm a saved booking. No appointment was booked; please try selecting the time again or use the appointment booking page.";
    else if (/\b(?:appointment|booking|slot)\b.{0,60}\b(?:booked|confirmed|scheduled)\b/i.test(message)) message = "I cannot confirm an appointment without a successful server booking. Please use the appointment booking page to select and confirm a time.";
    else if (confirmedFollowup) message = "Your request for a human follow-up was received. Please do not send patient information here.";
    return out({ ok: true, message: message.slice(0, 3000), actions });
  } catch { return out({ ok: false, error: "The receptionist is temporarily unavailable." }, 502); }
}
