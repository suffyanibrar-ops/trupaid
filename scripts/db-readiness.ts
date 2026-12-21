import { pool } from "../src/db";
import { checkDatabaseReadiness } from "../src/db/readiness";

async function main() {
  const result = await checkDatabaseReadiness();
  if (!result.ready) throw new Error(`Database schema is not ready. Run npm run db:migrate. Missing: ${result.missing.join(", ")}`);
  console.log("Database reachable; required application tables verified.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Database readiness failed.");
  process.exitCode = 1;
}).finally(async () => {
  await pool.end();
});
