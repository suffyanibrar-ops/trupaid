import { readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";

const migration = await readFile(new URL("../drizzle/0000_production_baseline.sql", import.meta.url), "utf8");
const journal = JSON.parse(await readFile(new URL("../drizzle/meta/_journal.json", import.meta.url), "utf8"));
const expectedTables = ["leads", "lead_status_changes", "admin_session_revocations", "api_rate_limits", "subscribers", "articles", "page_views", "events"];
assert.equal(journal.dialect, "postgresql");
assert.equal(journal.entries.length, 1);
assert.equal(journal.entries[0].tag, "0000_production_baseline");
for (const table of expectedTables) assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS \\"?${table}\\"?\\b`), `${table} table creation is idempotent`);
assert.match(migration, /ALTER TABLE leads ADD COLUMN IF NOT EXISTS is_demo/);
assert.match(migration, /UPDATE leads SET is_demo = true/);
assert.doesNotMatch(migration, /\bDROP\s+(TABLE|COLUMN)\b/i, "baseline must not delete data");
assert.doesNotMatch(migration, /CREATE TABLE IF NOT EXISTS patient_statements/i, "disabled patient statement storage must not be provisioned");
console.log(`Migration safety checks passed: ${expectedTables.length} required tables; idempotent create/additive upgrade; no destructive drop or patient table creation.`);
