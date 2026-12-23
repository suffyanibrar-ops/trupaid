import { mkdtemp, mkdir, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createClient } from "@libsql/client";

const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "trupaid-deploy-backup-test-"));
try {
  const databasePath = path.join(temporaryRoot, "trupaid.sqlite");
  const backupDirectory = path.join(temporaryRoot, "backups");
  await mkdir(backupDirectory, { mode: 0o700 });
  const database = createClient({ url: `file:${databasePath}` });
  await database.execute("CREATE TABLE backup_smoke (value TEXT NOT NULL)");
  await database.execute({ sql: "INSERT INTO backup_smoke (value) VALUES (?)", args: ["snapshot-ok"] });
  database.close();

  const helper = await readFile(new URL("../deploy/backup-sqlite.mjs", import.meta.url), "utf8");
  const result = execFileSync(process.execPath, ["--input-type=module"], {
    cwd: path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
    input: helper,
    encoding: "utf8",
    env: { ...process.env, NODE_ENV: "test", SQLITE_DATABASE_PATH: databasePath },
  }).trim();
  const backupPath = result.split(": ").at(-1);
  if (!backupPath || path.dirname(backupPath) !== backupDirectory) throw new Error("Backup was not written under the expected backup directory.");
  if (((await stat(backupPath)).mode & 0o777) !== 0o600) throw new Error("Backup permissions must be 0600.");

  const backup = createClient({ url: `file:${backupPath}` });
  const integrity = await backup.execute("PRAGMA integrity_check");
  const row = await backup.execute("SELECT value FROM backup_smoke");
  backup.close();
  if (String(integrity.rows[0]?.integrity_check) !== "ok" || row.rows[0]?.value !== "snapshot-ok") {
    throw new Error("Verified backup is missing data or failed SQLite integrity_check.");
  }
  console.log("Pre-deploy SQLite backup smoke passed: correct path, preserved test row, integrity ok, mode 0600.");
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
}
