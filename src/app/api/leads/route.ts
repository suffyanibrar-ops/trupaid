import { rateLimit } from "@/lib/rate-limit";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { events, leads } from "@/db/schema";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, max = 500) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function toNumeric(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return number.toFixed(2);
}

export async function POST(request: Request) {
  const limited = rateLimit(request, "leads", 5, 60_000);
  if (limited) return limited;
  try {
    await ensureSchema();
    const body = (await request.json()) as Record<string, unknown>;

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

    const [created] = await db
      .insert(leads)
      .values({
        fullName,
        email,
        phone,
        practiceName: clean(body.practiceName, 200),
        specialty: clean(body.specialty, 120),
        service: clean(body.service, 120),
        monthlyClaims: clean(body.monthlyClaims, 60),
        providers: clean(body.providers, 40),
        currentSetup: clean(body.currentSetup, 80),
        intent: clean(body.intent, 40) ?? "general",
        landingPage: clean(body.landingPage, 200),
        utmSource: clean(body.utmSource, 80),
        utmMedium: clean(body.utmMedium, 80),
        utmCampaign: clean(body.utmCampaign, 120),
        monthlyCollections: toNumeric(body.monthlyCollections),
        estimatedRecovery: toNumeric(body.estimatedRecovery),
        message: clean(body.source, 60) === "patient-helpdesk" ? null : clean(body.message, 4000),
        source: clean(body.source, 60) ?? "website",
      })
      .returning({ id: leads.id });

    // Conversion event — recorded only after the lead is safely stored.
    try {
      await db.insert(events).values({
        name: "lead_submitted",
        label: clean(body.source, 60) ?? "website",
        path: clean(body.landingPage, 200) ?? clean(body.source, 60),
      });
    } catch (eventError) {
      console.warn("[leads] conversion event not recorded", eventError);
    }

    return NextResponse.json({ ok: true, id: created?.id ?? null }, { status: 201 });
  } catch (error) {
    console.error("[leads] create failed", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save your request right now. Please call +1 (475) 347-7370 or email info@trupaidbilling.com.",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(100);
    return NextResponse.json({ ok: true, leads: rows });
  } catch (error) {
    console.error("[leads] list failed", error);
    return NextResponse.json({ ok: false, error: "Could not load leads." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { id?: number; status?: string };
    const statuses = ["new", "contacted", "qualified", "won", "closed"];
    if (!body.id || !body.status || !statuses.includes(body.status)) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 422 });
    }
    await db.update(leads).set({ status: body.status }).where(eq(leads.id, body.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[leads] update failed", error);
    return NextResponse.json({ ok: false, error: "Could not update lead." }, { status: 500 });
  }
}
