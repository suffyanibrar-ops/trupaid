import { checkDatabaseReadiness } from "../src/db/readiness";
import { client } from "../src/db";
async function main() {
  const result = await checkDatabaseReadiness();
  if (!result.ready) throw new Error(`SQLite schema is not ready. Missing: ${result.missing.join(", ")}`);
  console.log("SQLite reachable; migrated tables, schema version, and integrity checks verified.");
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "SQLite readiness failed."); process.exitCode = 1; }).finally(async () => { await client.close(); });
