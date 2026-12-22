import { db, client } from "../src/db";
import { ensureSchema } from "../src/db/ensure";
import { events, leads } from "../src/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";

const base = process.argv[2] ?? "http://127.0.0.1:3000";
const email = `integration-${crypto.randomUUID()}@example.invalid`;
const run = async () => {
  const body = {
    fullName: "Integration Test",
    email,
    practiceName: "Integration Test Practice",
    source: "website",
    intent: "general",
    landingPage: `/integration-test/${crypto.randomUUID()}`, 
    message: "Automated regression test; do not contact.",
  };
  const send = () => fetch(`${base}/api/leads`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base },
    body: JSON.stringify(body),
  });
  try {
    await ensureSchema();
    const first = await send();
    const firstBody = await first.json() as { ok?: boolean; id?: number; duplicate?: boolean };
    if (first.status !== 201 || !firstBody.ok || !firstBody.id || firstBody.duplicate) {
      throw new Error(`First lead submission was not stored successfully (HTTP ${first.status}).`);
    }
    const retry = await send();
    const retryBody = await retry.json() as { ok?: boolean; id?: number; duplicate?: boolean };
    if (retry.status !== 200 || retryBody.id !== firstBody.id || retryBody.duplicate !== true) {
      throw new Error(`Duplicate retry did not resolve to the original lead (HTTP ${retry.status}).`);
    }
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(leads)
      .where(and(eq(leads.email, email), gte(leads.createdAt, new Date(Date.now() - 300000))));
    if (Number(count) !== 1) throw new Error(`Expected one stored lead row, found ${count}.`);
    const [{ count: eventCount }] = await db.select({ count: sql<number>`count(*)` }).from(events)
      .where(and(eq(events.name, "lead_submitted"), eq(events.label, "website"), eq(events.path, body.landingPage), gte(events.createdAt, new Date(Date.now() - 300000))));
    if (Number(eventCount) !== 1) throw new Error("Successful storage was not followed by a conversion event.");
    console.log("Lead integration passed: persisted once, retry deduplicated to original id, conversion event stored after persistence.");
  } finally {
    await db.delete(leads).where(eq(leads.email, email));
    await db.delete(events).where(eq(events.path, body.landingPage));
  }
};

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Lead integration failed.");
  process.exitCode = 1;
}).finally(async () => {
  await client.close();
});
