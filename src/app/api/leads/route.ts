import { isSameOriginRequest, readJsonObject, safePublicPath } from "@/lib/request-validation";
import { rateLimit } from "@/lib/rate-limit";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { and, desc, eq, like, or, sql, gte, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, events, leadStatusChanges, leads } from "@/db/schema";
import { deliverLoggedEmail } from "@/lib/resend-queue";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const allowedSources = new Set(["website", "contact", "patient-helpdesk", "request-billing-review", "request-consultation", "exit-intent-first", "roi-calculator"]);
const allowedIntents = new Set(["general", "billing-review", "consultation", "callback"]);

function marketingTag(value: unknown, max: number) {
  const tag = clean(value, max);
  return tag && /^[a-zA-Z0-9._ -]+$/.test(tag) ? tag : null;
}

function clean(value: unknown, max = 500) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function toNumeric(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > 9_999_999_999.99) return null;
  return Number(number.toFixed(2));
}

export async function POST(request: Request) {
  if (request.headers.get("origin") && !isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  }
  const limited = await rateLimit(request, "leads", 5, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = await readJsonObject(request, 16_384);
    if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });

    // honeypot
    if (clean(body.website)) {
      return NextResponse.json({ ok: true, id: null });
    }

    const email = clean(body.email, 200)?.toLowerCase();
    if (!email || !emailPattern.test(email)) {
      return NextResponse.json({ ok: false, error: "A valid email address is required." }, { status: 422 });
    }

    const fullName = clean(body.fullName, 160);
    if (!fullName) {
      return NextResponse.json({ ok: false, error: "Please include your full name." }, { status: 422 });
    }

    const phone = clean(body.phone, 40);
    const rawSource = clean(body.source, 60) ?? "website";
    const source = allowedSources.has(rawSource) ? rawSource : "website";
    const rawIntent = clean(body.intent, 40) ?? "general";
    const intent = allowedIntents.has(rawIntent) ? rawIntent : "general";

    const practiceName = clean(body.practiceName, 200);
    const [created, duplicate] = await db.transaction(async (tx) => {
      const duplicateConditions = [eq(leads.email, email), eq(leads.source, source), eq(leads.intent, intent), eq(leads.isDemo, false), gte(leads.createdAt, new Date(Date.now() - 5 * 60_000))];
      duplicateConditions.push(practiceName ? eq(leads.practiceName, practiceName) : isNull(leads.practiceName));
      const [existing] = await tx.select({ id: leads.id }).from(leads).where(and(...duplicateConditions)).orderBy(desc(leads.createdAt)).limit(1);
      if (existing) return [{ id: existing.id }, true] as const;
      const [inserted] = await tx.insert(leads).values({
        fullName,
        email,
        phone,
        practiceName,
        specialty: clean(body.specialty, 120),
        service: clean(body.service, 120),
        monthlyClaims: clean(body.monthlyClaims, 60),
        providers: clean(body.providers, 40),
        currentSetup: clean(body.currentSetup, 80),
        intent,
        landingPage: safePublicPath(body.landingPage, 200),
        utmSource: marketingTag(body.utmSource, 80),
        utmMedium: marketingTag(body.utmMedium, 80),
        utmCampaign: marketingTag(body.utmCampaign, 120),
        monthlyCollections: toNumeric(body.monthlyCollections),
        estimatedRecovery: toNumeric(body.estimatedRecovery),
        // Callback/patient-support submissions do not need free text; never persist it.
        message: source === "patient-helpdesk" || intent === "callback" ? null : clean(body.message, 4000),
        source,
      }).returning({ id: leads.id });
      if (!inserted?.id) throw new Error("Lead insert returned no persisted row.");
      return [{ id: inserted.id }, false] as const;
    });
    if (duplicate) {
      return NextResponse.json({ ok: true, id: created.id, duplicate: true }, { status: 200 });
    }

    // Conversion event — recorded only after the lead is safely stored.
    try {
      await db.insert(events).values({
        name: "lead_submitted",
        label: source,
        path: safePublicPath(body.landingPage, 200) ?? "/",
      });
    } catch (eventError) {
      console.warn("[leads] conversion event not recorded", eventError);
    }

    const notificationTo = process.env.RESEND_NOTIFICATION_EMAIL?.trim();
    if (notificationTo && created?.id) {
      try {
        const delivery = await deliverLoggedEmail({ to: notificationTo, subject: "New TruPaid website enquiry", html: `<p>A new website enquiry was received.</p><p>Record ID: ${created.id}</p><p>Sign in to the admin console to review it securely.</p>`, idempotencyKey: `lead-notification-${created.id}`, kind: "lead_notification" });
        await db.insert(adminAuditLogs).values({ action: "email.lead_notification", entity: "lead", entityId: String(created.id), details: delivery.ok ? "Notification accepted by email provider." : `Notification not sent (${delivery.reason}).` });
      } catch {
        // Notification delivery must not undo or obscure the saved lead.
        console.warn("[leads] notification could not be recorded");
      }
    }
    return NextResponse.json({ ok: true, id: created?.id ?? null }, { status: 201 });
  } catch (error) {
    console.error("[leads] create failed", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save your request right now. Please call +1 860-781-9987 or email info@trupaidbilling.com.",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await ensureSchema();
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Math.min(10_000, Number.parseInt(params.get("page") ?? "1", 10) || 1));
    const limit = Math.max(10, Math.min(100, Number.parseInt(params.get("limit") ?? "50", 10) || 50));
    const offset = (page - 1) * limit;
    const search = (params.get("q") ?? "").trim().slice(0, 100).replace(/[\\%_]/g, "\\$&");
    const conditions = [eq(leads.isDemo, false)];
    if (search) conditions.push(or(
      like(leads.fullName, `%${search}%`),
      like(leads.email, `%${search}%`),
      like(leads.practiceName, `%${search}%`),
      like(leads.specialty, `%${search}%`),
      like(leads.source, `%${search}%`),
    )!);
    const condition = and(...conditions);
    const [rows, [{ total }], [{ pipelineValue }]] = await Promise.all([
      db.select().from(leads).where(condition).orderBy(desc(leads.createdAt), desc(leads.id)).limit(limit).offset(offset),
      db.select({ total: sql<number>`count(*)` }).from(leads).where(condition),
      db.select({ pipelineValue: sql<number>`coalesce(sum(${leads.estimatedRecovery}), 0)` }).from(leads).where(eq(leads.isDemo, false)),
    ]);
    return NextResponse.json({ ok: true, leads: rows, pagination: { page, limit, total: Number(total), pages: Math.ceil(Number(total) / limit) }, pipelineValue: Number(pipelineValue) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[leads] list failed", error);
    return NextResponse.json({ ok: false, error: "Could not load leads." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request, 2048);
    if (!body) return NextResponse.json({ ok: false, error: "Invalid or oversized JSON request." }, { status: 400 });
    const statuses = ["new", "contacted", "qualified", "won", "closed"];
    if (!Number.isSafeInteger(body.id) || Number(body.id) <= 0 || typeof body.status !== "string" || !statuses.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 422 });
    }
    await ensureSchema();
    const leadId = Number(body.id);
    const nextStatus = body.status as string;
    const updated = await db.transaction(async (tx) => {
      const [lead] = await tx.select({ id: leads.id, status: leads.status }).from(leads)
        .where(and(eq(leads.id, leadId), eq(leads.isDemo, false))).limit(1);
      if (!lead) return false;
      if (lead.status !== nextStatus) {
        await tx.update(leads).set({ status: nextStatus }).where(eq(leads.id, lead.id));
        await tx.insert(leadStatusChanges).values({ leadId: lead.id, previousStatus: lead.status, nextStatus });
        await tx.insert(adminAuditLogs).values({ action: "lead.status_changed", entity: "lead", entityId: String(lead.id), details: `${lead.status} -> ${nextStatus}` });
      }
      return true;
    });
    if (!updated) return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[leads] update failed", error);
    return NextResponse.json({ ok: false, error: "Could not update lead." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  if (!(await isAdminAuthenticated())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
    const body = await readJsonObject(request, 2048);
    if (!body || !Number.isSafeInteger(body.id) || Number(body.id) <= 0) return NextResponse.json({ ok: false, error: "A valid lead id is required." }, { status: 422 });
    await ensureSchema();
    const leadId = Number(body.id);
    const deleted = await db.transaction(async (tx) => {
      const [lead] = await tx.select({ id: leads.id }).from(leads).where(and(eq(leads.id, leadId), eq(leads.isDemo, false))).limit(1);
      if (!lead) return false;
      await tx.insert(adminAuditLogs).values({ action: "lead.deleted", entity: "lead", entityId: String(leadId) });
      await tx.delete(leads).where(eq(leads.id, leadId));
      return true;
    });
    return deleted ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  } catch (error) {
    console.error("[leads] delete failed", error);
    return NextResponse.json({ ok: false, error: "Could not delete lead." }, { status: 500 });
  }
}
