import { and, eq, gte, gt, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { adminSettings, appointmentHistory, appointmentTypes, appointments, availabilityExceptions, availabilityWindows } from "@/db/schema";

export async function configuredAppointmentTimezone() {
  const [saved] = await db.select({ value: adminSettings.value }).from(adminSettings).where(eq(adminSettings.key, "appointment_timezone")).limit(1);
  const value = saved?.value.trim() || process.env.APPOINTMENT_TIMEZONE?.trim();
  if (!value) return null;
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return value; } catch { return null; }
}
function localParts(date: Date, timezone: string) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit", hourCycle: "h23" }).formatToParts(date).map((part) => [part.type, part.value]));
  return { weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday), minute: Number(parts.hour) * 60 + Number(parts.minute), localDate: `${parts.year}-${parts.month}-${parts.day}` };
}
export type Slot = { startsAt: string; appointmentTypeId: number };
export function getLocalAppointmentParts(date: Date, timezone: string) { return localParts(date, timezone); }
export async function getOpenAppointmentSlots({ days = 14, maxSlots = 500 }: { days?: number; maxSlots?: number } = {}) {
  const timezone = await configuredAppointmentTimezone();
  if (!timezone) return { configured: false, timezone: null, appointmentTypes: [] as { id: number; name: string; durationMinutes: number }[], slots: [] as Slot[] };
  const from = new Date(); const until = new Date(from.getTime() + days * 86_400_000);
  const [types, windows, booked, exceptions] = await Promise.all([
    db.select({ id: appointmentTypes.id, name: appointmentTypes.name, durationMinutes: appointmentTypes.durationMinutes }).from(appointmentTypes).where(eq(appointmentTypes.active, true)),
    db.select().from(availabilityWindows).where(eq(availabilityWindows.active, true)),
    db.select({ startsAt: appointments.startsAt, endsAt: appointments.endsAt }).from(appointments).where(and(gt(appointments.startsAt, from), lt(appointments.startsAt, until), ne(appointments.status, "canceled"))),
    db.select().from(availabilityExceptions).where(and(eq(availabilityExceptions.active, true), gte(availabilityExceptions.localDate, localParts(from, timezone).localDate), lt(availabilityExceptions.localDate, localParts(until, timezone).localDate))),
  ]);
  const exceptionByDate = new Map<string, typeof exceptions>();
  for (const item of exceptions) exceptionByDate.set(item.localDate, [...(exceptionByDate.get(item.localDate) ?? []), item]);
  const slots: Slot[] = [];
  for (const type of types) for (let ms = Math.ceil(from.getTime() / 1_800_000) * 1_800_000; ms < until.getTime() && slots.length < maxSlots; ms += 1_800_000) {
    const date = new Date(ms); const local = localParts(date, timezone); const exceptionsForDate = exceptionByDate.get(local.localDate) ?? [];
    const blackedOut = exceptionsForDate.some((item) => item.kind === "blackout");
    const dateHours = exceptionsForDate.filter((item) => item.kind === "hours");
    const available = dateHours.length ? dateHours.some((item) => item.startMinute !== null && item.endMinute !== null && local.minute >= item.startMinute && local.minute + type.durationMinutes <= item.endMinute) : windows.some((window) => window.weekday === local.weekday && local.minute >= window.startMinute && local.minute + type.durationMinutes <= window.endMinute);
    const conflict = booked.some((booking) => ms < booking.endsAt.getTime() && ms + type.durationMinutes * 60_000 > booking.startsAt.getTime());
    if (!blackedOut && available && !conflict) slots.push({ startsAt: date.toISOString(), appointmentTypeId: type.id });
  }
  return { configured: true, timezone, appointmentTypes: types, slots };
}
export async function bookAppointment(input: { appointmentTypeId: number; startsAt: string; fullName: string; email: string; phone?: string | null; source?: "website" | "assistant" }) {
  const timezone = await configuredAppointmentTimezone();
  if (!timezone) return { ok: false as const, reason: "timezone_unconfigured" };
  const startMs = Date.parse(input.startsAt); const now = Date.now();
  if (!Number.isFinite(startMs) || new Date(startMs).toISOString() !== input.startsAt || startMs % 1_800_000 !== 0 || startMs < now + 5 * 60_000 || startMs > now + 30 * 86_400_000) return { ok: false as const, reason: "invalid_time" };
  try {
    const booking = await db.transaction(async (tx) => {
      const [type] = await tx.select().from(appointmentTypes).where(and(eq(appointmentTypes.id, input.appointmentTypeId), eq(appointmentTypes.active, true))).limit(1);
      if (!type) throw new Error("TYPE_UNAVAILABLE");
      const endMs = startMs + type.durationMinutes * 60_000; const local = localParts(new Date(startMs), timezone);
      const [exceptionList, weeklyWindows] = await Promise.all([
        tx.select().from(availabilityExceptions).where(and(eq(availabilityExceptions.localDate, local.localDate), eq(availabilityExceptions.active, true))),
        tx.select().from(availabilityWindows).where(and(eq(availabilityWindows.weekday, local.weekday), eq(availabilityWindows.active, true))),
      ]);
      if (exceptionList.some((item) => item.kind === "blackout")) throw new Error("TIME_UNAVAILABLE");
      const dateHours = exceptionList.filter((item) => item.kind === "hours");
      const fitsHours = dateHours.length ? dateHours.some((item) => item.startMinute !== null && item.endMinute !== null && local.minute >= item.startMinute && local.minute + type.durationMinutes <= item.endMinute) : weeklyWindows.some((window) => local.minute >= window.startMinute && local.minute + type.durationMinutes <= window.endMinute);
      if (!fitsHours) throw new Error("TIME_UNAVAILABLE");
      const conflicts = await tx.select({ id: appointments.id }).from(appointments).where(and(lt(appointments.startsAt, new Date(endMs)), gt(appointments.endsAt, new Date(startMs)), ne(appointments.status, "canceled"))).limit(1);
      if (conflicts.length) throw new Error("TIME_TAKEN");
      const [created] = await tx.insert(appointments).values({ appointmentTypeId: type.id, fullName: input.fullName, email: input.email, phone: input.phone ?? null, startsAt: new Date(startMs), endsAt: new Date(endMs), timezone, source: input.source ?? "website" }).returning({ id: appointments.id });
      if (!created) throw new Error("PERSIST_FAILED");
      await tx.insert(appointmentHistory).values({ appointmentId: created.id, action: "booked", details: input.source === "assistant" ? "Booked after explicit assistant request." : "Website booking created." });
      return created;
    });
    return { ok: true as const, appointmentId: booking.id, startsAt: input.startsAt, timezone };
  } catch (error) {
    const message = error instanceof Error ? error.message : ""; const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (["TIME_TAKEN", "TIME_UNAVAILABLE", "TYPE_UNAVAILABLE"].includes(message) || code === "SQLITE_BUSY" || code === "SQLITE_LOCKED") return { ok: false as const, reason: "conflict" };
    console.error("[appointments] booking transaction failed", error); return { ok: false as const, reason: "internal" };
  }
}
