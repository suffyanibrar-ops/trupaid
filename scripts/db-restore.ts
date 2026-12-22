import fs from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { isWithinPersistentDisk } from "../src/lib/production-env";

async function main() {
  const source = process.argv[2];
  const target = process.env.SQLITE_DATABASE_PATH?.trim();
  if (!source || !target || !path.isAbsolute(target)) throw new Error("Usage: npm run db:restore -- /absolute/path/to/backup.sqlite with SQLITE_DATABASE_PATH set to an absolute path.");
  const backupPath = path.resolve(source); const targetPath = path.resolve(target);
  if (backupPath === targetPath) throw new Error("Restore source and target must be different files.");
  if (process.env.NODE_ENV === "production") {
    const mounted = await fs.readFile("/proc/self/mountinfo", "utf8").then((mounts) => mounts.split("\n").some((line) => {
      const mountPoint = line.split(" ")[4]?.replace(/\\([0-7]{3})/g, (_match, octal: string) => String.fromCharCode(Number.parseInt(octal, 8)));
      return mountPoint === "/var/data";
    })).catch(() => false);
    if (!isWithinPersistentDisk(targetPath) || !mounted) throw new Error("Production restore target must be under /var/data on an actual persistent mount.");
  }
  const verifier = createClient({ url: `file:${backupPath}` });
  try {
    const check = await verifier.execute("PRAGMA integrity_check");
    if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Backup integrity check failed; restore aborted.");
    const tables = await verifier.execute("SELECT name FROM sqlite_master WHERE type='table'");
    const present = new Set(tables.rows.map((row) => String(row.name)));
    for (const table of ["leads", "articles", "events", "admin_credentials", "admin_settings"]) if (!present.has(table)) throw new Error(`Backup is missing required table ${table}; restore aborted.`);
  } finally { await verifier.close(); }
  await fs.mkdir(path.dirname(targetPath), { recursive: true, mode: 0o700 });
  try {
    await fs.access(targetPath);
    const safety = `${targetPath}.pre-restore-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    await fs.copyFile(targetPath, safety, constants.COPYFILE_EXCL); await fs.chmod(safety, 0o600);
    console.log(`Current database copied to ${safety}`);
  } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  const temp = `${targetPath}.restore-tmp`;
  await fs.rm(temp, { force: true });
  await fs.copyFile(backupPath, temp, constants.COPYFILE_EXCL); await fs.chmod(temp, 0o600);
  await fs.rm(`${targetPath}-wal`, { force: true }); await fs.rm(`${targetPath}-shm`, { force: true });
  await fs.rename(temp, targetPath);
  const restored = createClient({ url: `file:${targetPath}` });
  try {
    const check = await restored.execute("PRAGMA integrity_check");
    if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Restored database failed integrity check.");
  } finally { await restored.close(); }
  console.log(`Restored and integrity-checked ${targetPath}. Stop the application before running this command; restart it after restore.`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Database restore failed."); process.exitCode = 1; });
