import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";

export const requiredDatabaseTables = [
  "leads",
  "lead_status_changes",
  "admin_session_revocations",
  "api_rate_limits",
  "subscribers",
  "articles",
  "page_views",
  "events",
] as const;

export function buildDatabaseReadinessQuery() {
  const tableNames = requiredDatabaseTables.map((tableName) => sql`${tableName}`);
  return sql`
    SELECT table_name, to_regclass('public.' || table_name) IS NOT NULL AS present
    FROM unnest(ARRAY[${sql.join(tableNames, sql`, `)}]::text[]) AS required_tables(table_name)
  `;
}

export async function checkDatabaseReadiness() {
  if (!hasDatabase) return { ready: false, missing: [...requiredDatabaseTables] };
  const result = await db.execute(buildDatabaseReadinessQuery());
  const missing = result.rows.filter((row) => row.present !== true).map((row) => String(row.table_name));
  return { ready: missing.length === 0, missing };
}
