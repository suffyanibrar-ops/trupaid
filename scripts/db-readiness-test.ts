import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
async function main() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-sqlite-ready-"));
  process.env.SQLITE_DATABASE_PATH = path.join(temp, "ready.sqlite");
  // Match the VPS first-start condition: a pre-created, zero-byte, private DB file.
  await fs.writeFile(process.env.SQLITE_DATABASE_PATH, "", { mode: 0o600 });
  process.env.ADMIN_BOOTSTRAP_PASSWORD = "Test-Bootstrap-Password-20!";
  const [{ ensureSchema }, { checkDatabaseReadiness, requiredDatabaseTables }, { client }] = await Promise.all([import("../src/db/ensure"), import("../src/db/readiness"), import("../src/db")]);
  try {
    await ensureSchema(); await ensureSchema();
    const ready = await checkDatabaseReadiness();
    assert.equal(ready.ready, true); assert.deepEqual(ready.missing, []);
    const migrations = await client.execute("SELECT id FROM __drizzle_migrations");
    assert.equal(migrations.rows.length, 5);
    const fk = await client.execute("PRAGMA foreign_keys"); assert.equal(Number(fk.rows[0].foreign_keys), 1);
    const wal = await client.execute("PRAGMA journal_mode"); assert.equal(String(wal.rows[0].journal_mode).toLowerCase(), "wal");
    const integrity = await client.execute("PRAGMA integrity_check"); assert.equal(String(integrity.rows[0].integrity_check), "ok");
    const admin = await client.execute("SELECT must_change_password FROM admin_credentials LIMIT 1");
    assert.equal(Number(admin.rows[0]?.must_change_password), 1, "first-start bootstrap credential must require password change");
    const actual = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    for (const table of requiredDatabaseTables) assert.ok(actual.rows.some((row) => row.name === table), `missing ${table}`);
    console.log(`SQLite schema readiness passed: ${requiredDatabaseTables.length} tables, all tracked migrations applied exactly once, foreign keys enabled, integrity ok.`);
  } finally { await client.close(); await fs.rm(temp, { recursive: true, force: true }); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
