import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";

/**
 * Legacy call-site compatibility: schema changes are deployment migrations only.
 * This function is now a lightweight readiness probe and never executes DDL or seeds.
 */
export async function ensureSchema() {
  if (!hasDatabase) throw new Error("DATABASE_URL is not configured.");
  await db.execute(sql`SELECT 1`);
}
