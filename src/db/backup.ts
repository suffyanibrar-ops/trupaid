import fs from "node:fs/promises";
import path from "node:path";
import { client, databaseFilePath } from "@/db";
import { createClient } from "@libsql/client";

export async function createDatabaseBackup(outputPath?: string) {
  if (!databaseFilePath) throw new Error("Database backups are unavailable during a production build.");
  const source = await fs.lstat(databaseFilePath).catch(() => null);
  if (!source?.isFile() || source.isSymbolicLink()) throw new Error("SQLite source database is missing or is not a regular file; refusing backup.");
  const directory = path.dirname(databaseFilePath);
  const backupDirectory = path.resolve(outputPath ? path.dirname(outputPath) : path.join(directory, "backups"));
  if (process.env.NODE_ENV === "production") {
    const allowed = path.join(directory, "backups");
    const relative = path.relative(allowed, backupDirectory);
    if (backupDirectory !== allowed && (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative))) throw new Error("Production backups must be written under /var/lib/trupaid/backups.");
  } else await fs.mkdir(backupDirectory, { recursive: true, mode: 0o700 });
  const directoryStat = await fs.lstat(backupDirectory).catch(() => null);
  if (!directoryStat?.isDirectory() || directoryStat.isSymbolicLink()) throw new Error("Backup directory must already exist and be a real directory.");
  const filename = outputPath ? path.resolve(outputPath) : path.join(backupDirectory, `trupaid-${new Date().toISOString().replace(/[:.]/g, "-")}.sqlite`);
  if (filename === databaseFilePath) throw new Error("Backup target must not be the live SQLite database.");
  const existing = await fs.lstat(filename).catch((error) => { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; });
  if (existing) throw new Error("Backup target already exists; refusing to overwrite it.");
  const temp = path.join(backupDirectory, `.backup-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`);
  try {
    await client.execute({ sql: "VACUUM INTO ?", args: [temp] });
    await fs.chmod(temp, 0o600);
    const verifier = createClient({ url: `file:${temp}` });
    try {
      const check = await verifier.execute("PRAGMA integrity_check");
      if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Backup integrity check failed.");
    } finally { await verifier.close(); }
    await fs.link(temp, filename);
  } finally { await fs.rm(temp, { force: true }); }
  const files = (await fs.readdir(backupDirectory)).filter((name) => /^trupaid-.*\.sqlite$/.test(name)).map((name) => path.join(backupDirectory, name));
  const stats = await Promise.all(files.map(async (file) => ({ file, mtime: (await fs.stat(file)).mtimeMs })));
  stats.sort((a, b) => b.mtime - a.mtime);
  await Promise.all(stats.slice(7).map(({ file }) => fs.rm(file, { force: true })));
  return filename;
}
