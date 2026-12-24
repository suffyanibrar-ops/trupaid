import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, appointmentHistory, appointments, appointmentTypes, availabilityExceptions, availabilityWindows } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { bookAppointment, configuredAppointmentTimezone, getOpenAppointmentSlots } from "@/lib/appointment-service";
import { isSameOriginRequest, readJsonObject } from "@/lib/request-validation";
import { rateLimit } from "@/lib/rate-limit";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const response = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  await ensureSchema();
  const params = new URL(request.url).searchParams;
  if (params.get("admin") === "1") {
    if (!(await isAdminAuthenticated())) return response({ ok: false, error: "Unauthorized." }, 401);
    const [rows, types, windows, exceptions] = await Promise.all([
      db.select().from(appointments).orderBy(asc(appointments.startsAt)).limit(500),
      db.select().from(appointmentTypes).orderBy(asc(appointmentTypes.name)),
      db.select().from(availabilityWindows).orderBy(asc(availabilityWindows.weekday), asc(availabilityWindows.startMinute)),
      db.select().from(availabilityExceptions).orderBy(asc(availabilityExceptions.localDate)),
    ]);
    return response({ ok: true, appointments: rows, types, windows, exceptions, timezone: await configuredAppointmentTimezone() });
  }
  return response({ ok: true, ...await getOpenAppointmentSlots() });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") && !isSameOriginRequest(request)) return response({ ok: false, error: "Cross-origin request rejected." }, 403);
  const limited = await rateLimit(request, "appointments-book", 5, 60 * 60_000); if (limited) return limited;
  const body = await readJsonObject(request, 2048);
  if (!body || !Number.isSafeInteger(body.appointmentTypeId) || typeof body.startsAt !== "string" || typeof body.fullName !== "string" || typeof body.email !== "string") return response({ ok: false, error: "Provide appointment type, available time, name and email." }, 422);
  const fullName = body.fullName.trim().slice(0, 160); const email = body.email.trim().toLowerCase();
  if (!fullName || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || email.length > 254) return response({ ok: false, error: "Enter a valid name and email." }, 422);
  await ensureSchema();
  const result = await bookAppointment({ appointmentTypeId: Number(body.appointmentTypeId), startsAt: body.startsAt, fullName, email, phone: typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : null });
  if (result.ok) return response({ ok: true, appointmentId: result.appointmentId, message: "Your appointment request is booked." }, 201);
  if (result.reason === "conflict") return response({ ok: false, error: "That time is no longer available. Please select another time." }, 409);
  if (result.reason === "timezone_unconfigured") return response({ ok: false, error: "Appointment timezone is not configured." }, 503);
  if (result.reason === "invalid_time") return response({ ok: false, error: "Choose a valid future available time." }, 422);
  return response({ ok: false, error: "We could not save the booking right now." }, 500);
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return response({ ok: false, error: "Cross-origin request rejected." }, 403);
  if (!(await isAdminAuthenticated())) return response({ ok: false, error: "Unauthorized." }, 401);
  const body = await readJsonObject(request, 2048);
  if (!body || !Number.isSafeInteger(body.id) || !["booked", "confirmed", "canceled", "completed", "no_show"].includes(String(body.status))) return response({ ok: false, error: "Invalid appointment update." }, 422);
  await ensureSchema();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx.select({ id: appointments.id, status: appointments.status }).from(appointments).where(eq(appointments.id, Number(body.id))).limit(1);
    if (!row) return false;
    await tx.update(appointments).set({ status: String(body.status), updatedAt: new Date() }).where(eq(appointments.id, row.id));
    await tx.insert(appointmentHistory).values({ appointmentId: row.id, action: "status_changed", details: `${row.status} -> ${String(body.status)}` });
    await tx.insert(adminAuditLogs).values({ action: "appointment.status_changed", entity: "appointment", entityId: String(row.id), details: `${row.status} -> ${String(body.status)}` });
    return true;
  });
  return updated ? response({ ok: true }) : response({ ok: false, error: "Appointment not found." }, 404);
}
