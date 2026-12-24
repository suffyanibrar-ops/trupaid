import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isSameOriginRequest, readJsonObject } from "@/lib/request-validation";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, adminSettings, appointmentTypes, availabilityExceptions, availabilityWindows } from "@/db/schema";
import { configuredAppointmentTimezone } from "@/lib/appointment-service";
import { and, asc, eq } from "drizzle-orm";
const out = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  if (!(await isAdminAuthenticated())) return out({ ok: false, error: "Unauthorized." }, 401);
  await ensureSchema();
  const [types, windows, exceptions] = await Promise.all([db.select().from(appointmentTypes).orderBy(asc(appointmentTypes.name)), db.select().from(availabilityWindows).orderBy(asc(availabilityWindows.weekday), asc(availabilityWindows.startMinute)), db.select().from(availabilityExceptions).orderBy(asc(availabilityExceptions.localDate))]);
  return out({ ok: true, types, windows, exceptions, timezone: await configuredAppointmentTimezone() });
}
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return out({ ok: false, error: "Cross-origin request rejected." }, 403);
  if (!(await isAdminAuthenticated())) return out({ ok: false, error: "Unauthorized." }, 401);
  const body = await readJsonObject(request, 8192);
  if (!body || !["type", "window", "blackout", "date_hours", "timezone"].includes(String(body.kind))) return out({ ok: false, error: "Invalid settings request." }, 422);
  await ensureSchema();
  if (body.kind === "timezone") {
    const timezone = typeof body.timezone === "string" ? body.timezone.trim() : "";
    try { if (!timezone || timezone.length > 80) throw new Error(); new Intl.DateTimeFormat("en", { timeZone: timezone }); }
    catch { return out({ ok: false, error: "Enter a valid IANA time zone identifier." }, 422); }
    await db.insert(adminSettings).values({ key: "appointment_timezone", value: timezone, updatedAt: new Date() }).onConflictDoUpdate({ target: adminSettings.key, set: { value: timezone, updatedAt: new Date() } });
    await db.insert(adminAuditLogs).values({ action: "appointment_timezone.updated", entity: "admin_setting", details: "Appointment business timezone updated." });
    return out({ ok: true, timezone });
  }
  if (body.kind === "type") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const duration = Number(body.durationMinutes);
    if (!name || !Number.isInteger(duration) || duration < 15 || duration > 240) return out({ ok: false, error: "Appointment type requires a name and duration from 15 to 240 minutes." }, 422);
    try { const [type] = await db.insert(appointmentTypes).values({ name, durationMinutes: duration }).returning({ id: appointmentTypes.id }); await db.insert(adminAuditLogs).values({ action: "appointment_type.created", entity: "appointment_type", entityId: String(type.id) }); return out({ ok: true, id: type.id }, 201); }
    catch { return out({ ok: false, error: "Type could not be added; names must be unique." }, 409); }
  }
  if (body.kind === "blackout" || body.kind === "date_hours") {
    const localDate = typeof body.localDate === "string" ? body.localDate : "";
    const timezone = await configuredAppointmentTimezone();
    if (!timezone) return out({ ok: false, error: "Set a valid business timezone before configuring date exceptions." }, 503);
    const todayParts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).map((part) => [part.type, part.value]));
    const todayLocal = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate) || new Date(`${localDate}T00:00:00Z`).toISOString().slice(0, 10) !== localDate || localDate < todayLocal) return out({ ok: false, error: "Choose a valid current or future local date." }, 422);
    const kind = body.kind === "blackout" ? "blackout" : "hours";
    const startMinute = Number(body.startMinute); const endMinute = Number(body.endMinute);
    if (kind === "hours" && (!Number.isInteger(startMinute) || !Number.isInteger(endMinute) || startMinute < 0 || endMinute > 1440 || endMinute <= startMinute || startMinute % 15 || endMinute % 15)) return out({ ok: false, error: "Date-specific hours require valid 15-minute-aligned local start/end times." }, 422);
    const [exception] = await db.insert(availabilityExceptions).values({ localDate, kind, startMinute: kind === "hours" ? startMinute : null, endMinute: kind === "hours" ? endMinute : null, reason: typeof body.reason === "string" ? body.reason.trim().slice(0, 200) || null : null }).returning({ id: availabilityExceptions.id });
    await db.insert(adminAuditLogs).values({ action: `availability_exception.${kind}`, entity: "availability_exception", entityId: String(exception.id), details: localDate });
    return out({ ok: true, id: exception.id }, 201);
  }
  const weekday = Number(body.weekday); const startMinute = Number(body.startMinute); const endMinute = Number(body.endMinute);
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6 || !Number.isInteger(startMinute) || !Number.isInteger(endMinute) || startMinute < 0 || endMinute > 1440 || endMinute <= startMinute || startMinute % 15 || endMinute % 15) return out({ ok: false, error: "Choose a weekday and valid 15-minute-aligned local start/end times." }, 422);
  const [window] = await db.insert(availabilityWindows).values({ weekday, startMinute, endMinute }).returning({ id: availabilityWindows.id });
  await db.insert(adminAuditLogs).values({ action: "availability_window.created", entity: "availability_window", entityId: String(window.id) });
  return out({ ok: true, id: window.id }, 201);
}
export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return out({ ok: false, error: "Cross-origin request rejected." }, 403);
  if (!(await isAdminAuthenticated())) return out({ ok: false, error: "Unauthorized." }, 401);
  const body = await readJsonObject(request, 1024); const id = Number(body?.id); const kind = body?.kind;
  if (!Number.isSafeInteger(id) || id < 1 || !["type", "window", "exception"].includes(String(kind))) return out({ ok: false, error: "Invalid deletion request." }, 422);
  await ensureSchema();
  const result = kind === "type"
    ? await db.update(appointmentTypes).set({ active: false }).where(and(eq(appointmentTypes.id, id), eq(appointmentTypes.active, true))).returning({ id: appointmentTypes.id })
    : kind === "window"
      ? await db.update(availabilityWindows).set({ active: false }).where(and(eq(availabilityWindows.id, id), eq(availabilityWindows.active, true))).returning({ id: availabilityWindows.id })
      : await db.update(availabilityExceptions).set({ active: false }).where(and(eq(availabilityExceptions.id, id), eq(availabilityExceptions.active, true))).returning({ id: availabilityExceptions.id });
  if (!result.length) return out({ ok: false, error: "Active appointment setting not found." }, 404);
  await db.insert(adminAuditLogs).values({ action: "appointment_setting.disabled", entity: String(kind), entityId: String(id) });
  return out({ ok: true });
}
