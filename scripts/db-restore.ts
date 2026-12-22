import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@libsql/client";
import { assertProductionSQLiteStorage, HOSTINGER_DATABASE_PATH } from "../src/lib/production-env";

async function main() {
  const source = process.argv[2];
  const target = process.env.SQLITE_DATABASE_PATH?.trim();
  if (!source || !target || !path.isAbsolute(target)) throw new Error("Usage: npm run db:restore -- /absolute/path/to/backup.sqlite with SQLITE_DATABASE_PATH set to an absolute path.");
  const backupPath = path.resolve(source); const targetPath = path.resolve(target);
  if (backupPath === targetPath) throw new Error("Restore source and target must be different files.");
  if (process.env.NODE_ENV === "production") {
    if (targetPath !== HOSTINGER_DATABASE_PATH) throw new Error(`Production restore target must be ${HOSTINGER_DATABASE_PATH}.`);
    assertProductionSQLiteStorage(targetPath, { probe: false });
  }
  const backupStat = await fs.lstat(backupPath);
  if (!backupStat.isFile() || backupStat.isSymbolicLink()) throw new Error("Restore source must be a regular file, not a symlink.");
  const verifier = createClient({ url: `file:${backupPath}` });
  try {
    const check = await verifier.execute("PRAGMA integrity_check");
    if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Backup integrity check failed; restore aborted.");
    const tables = await verifier.execute("SELECT name FROM sqlite_master WHERE type='table'");
    const present = new Set(tables.rows.map((row) => String(row.name)));
    for (const table of ["leads", "articles", "events", "admin_credentials", "admin_settings"]) if (!present.has(table)) throw new Error(`Backup is missing required table ${table}; restore aborted.`);
  } finally { await verifier.close(); }
  const parentStat = await fs.lstat(path.dirname(targetPath));
  if (!parentStat.isDirectory() || parentStat.isSymbolicLink()) throw new Error("Restore target directory must already exist and be a real directory.");
  const current = await fs.lstat(targetPath).catch((error) => {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  });
  if (current && (!current.isFile() || current.isSymbolicLink())) throw new Error("Existing restore target must be a regular file, not a symlink.");
  if (current) {
    const safety = `${targetPath}.pre-restore-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    const live = createClient({ url: `file:${targetPath}` });
    try { await live.execute({ sql: "VACUUM INTO ?", args: [safety] }); }
    finally { await live.close(); }
    await fs.chmod(safety, 0o600);
    const safetyCheck = createClient({ url: `file:${safety}` });
    try {
      const result = await safetyCheck.execute("PRAGMA integrity_check");
      if (String(result.rows[0]?.integrity_check) !== "ok") throw new Error("Pre-restore safety copy failed integrity check; restore aborted.");
    } finally { await safetyCheck.close(); }
    console.log(`Current database preserved as ${safety}`);
  }
  const temp = path.join(path.dirname(targetPath), `.restore-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.sqlite`);
  try {
    await fs.copyFile(backupPath, temp, fs.constants.COPYFILE_EXCL); await fs.chmod(temp, 0o600);
    const staged = createClient({ url: `file:${temp}` });
    try {
      const check = await staged.execute("PRAGMA integrity_check");
      if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Staged restore failed integrity check.");
      const fk = await staged.execute("PRAGMA foreign_key_check");
      if (fk.rows.length) throw new Error("Staged restore failed foreign-key integrity check.");
    } finally { await staged.close(); }
    await fs.rm(`${targetPath}-wal`, { force: true }); await fs.rm(`${targetPath}-shm`, { force: true });
    await fs.rename(temp, targetPath);
  } finally { await fs.rm(temp, { force: true }); }
  console.log(`Restored and integrity-checked ${targetPath}. Stop the application before running this command; restart it after restore.`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Database restore failed."); process.exitCode = 1; });
