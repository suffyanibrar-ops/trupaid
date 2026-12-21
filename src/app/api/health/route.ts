import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Health endpoint.
 *
 * Always returns 200 while the application itself is able to serve requests, so
 * that platform healthchecks (Vercel, Render, Docker, Kubernetes) do not take a
 * working site out of rotation when the database is briefly unreachable or not
 * yet configured. Database reachability is reported in the payload instead.
 */
async function databaseReachable() {
  if (!hasDatabase) return false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const probe = db.execute(sql`select 1`);
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("database probe timed out")), 3000);
    });
    await Promise.race([probe, timeout]);
    return true;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function GET() {
  const database = await databaseReachable();

  return Response.json(
    {
      ok: true,
      status: database ? "healthy" : "degraded",
      database,
      configured: hasDatabase,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
