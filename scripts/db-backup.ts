import { ensureSchema } from "../src/db/ensure";
import { createDatabaseBackup } from "../src/db/backup";
import { client } from "../src/db";
async function main() { await ensureSchema(); console.log(`Verified SQLite backup: ${await createDatabaseBackup(process.argv[2])}`); }
main().catch((error) => { console.error(error instanceof Error ? error.message : "Backup failed."); process.exitCode = 1; }).finally(async () => { await client.close(); });
