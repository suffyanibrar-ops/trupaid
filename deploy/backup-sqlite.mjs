import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { createClient } from "@libsql/client";

const productionDatabase = "/var/lib/trupaid/trupaid.sqlite";
const database = process.env.NODE_ENV === "production"
  ? productionDatabase
  : path.resolve(process.env.SQLITE_DATABASE_PATH || productionDatabase);
const dataDirectory = path.dirname(database);
const backupDirectory = path.join(dataDirectory, "backups");
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupFile = path.join(backupDirectory, `trupaid-${timestamp}-${randomBytes(4).toString("hex")}.sqlite`);
const temporaryFile = path.join(backupDirectory, `.backup-${process.pid}-${randomBytes(8).toString("hex")}.tmp`);

let source;
let backup;
try {
  const sourceStat = await fs.lstat(database);
  if (!sourceStat.isFile() || sourceStat.isSymbolicLink()) throw new Error("Production SQLite database is not a regular file.");
  const backupStat = await fs.lstat(backupDirectory);
  if (!backupStat.isDirectory() || backupStat.isSymbolicLink()) throw new Error("SQLite backup directory is not a real directory.");
  try {
    await fs.lstat(backupFile);
    throw new Error("Generated backup name already exists; refusing to overwrite.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }

  source = createClient({ url: `file:${database}` });
  await source.execute({ sql: "VACUUM INTO ?", args: [temporaryFile] });
  await fs.chmod(temporaryFile, 0o600);

  backup = createClient({ url: `file:${temporaryFile}` });
  const result = await backup.execute("PRAGMA integrity_check");
  if (String(result.rows[0]?.integrity_check) !== "ok") throw new Error("SQLite backup integrity check failed.");
  await backup.close();
  backup = undefined;
  await fs.link(temporaryFile, backupFile);
  console.log(`Verified SQLite backup created: ${backupFile}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "SQLite backup failed.");
  process.exitCode = 1;
} finally {
  if (backup) backup.close();
  if (source) source.close();
  await fs.rm(temporaryFile, { force: true }).catch(() => {});
}
