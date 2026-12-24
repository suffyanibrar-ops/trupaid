import { client } from "@/db";
import { ensureSchema } from "@/db/ensure";

export const requiredDatabaseTables = ["leads", "lead_status_changes", "admin_session_revocations", "api_rate_limits", "subscribers", "articles", "page_views", "events", "admin_credentials", "admin_settings", "admin_audit_logs", "appointment_types", "availability_windows", "availability_exceptions", "appointments", "appointment_history", "email_notifications", "resend_events"] as const;

export async function checkDatabaseReadiness() {
  await ensureSchema();
  const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
  const names = new Set(result.rows.map((row) => String(row.name)));
  const missing = requiredDatabaseTables.filter((name) => !names.has(name));
  return { ready: missing.length === 0, missing: [...missing] };
}
