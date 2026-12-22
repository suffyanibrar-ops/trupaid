import fs from "node:fs/promises";
import path from "node:path";
import { client, databaseFilePath } from "@/db";
import { createClient } from "@libsql/client";

export async function createDatabaseBackup(outputPath?: string) {
  if (!databaseFilePath) throw new Error("Database backups are unavailable during a production build.");
  const directory = path.dirname(databaseFilePath);
  const backupDirectory = path.resolve(outputPath ? path.dirname(outputPath) : path.join(directory, "backups"));
  await fs.mkdir(backupDirectory, { recursive: true, mode: 0o700 });
  const filename = outputPath ? path.resolve(outputPath) : path.join(backupDirectory, `trupaid-${new Date().toISOString().replace(/[:.]/g, "-")}.sqlite`);
  if (filename === databaseFilePath) throw new Error("Backup target must not be the live SQLite database.");
  try { await fs.access(filename); throw new Error("Backup target already exists; refusing to overwrite it."); } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  await client.execute({ sql: "VACUUM INTO ?", args: [filename] });
  await fs.chmod(filename, 0o600);
  const verifier = createClient({ url: `file:${filename}` });
  try {
    const check = await verifier.execute("PRAGMA integrity_check");
    if (String(check.rows[0]?.integrity_check) !== "ok") throw new Error("Backup integrity check failed.");
  } finally { await verifier.close(); }
  const files = (await fs.readdir(backupDirectory)).filter((name) => /^trupaid-.*\.sqlite$/.test(name)).map((name) => path.join(backupDirectory, name));
  const stats = await Promise.all(files.map(async (file) => ({ file, mtime: (await fs.stat(file)).mtimeMs })));
  stats.sort((a, b) => b.mtime - a.mtime);
  await Promise.all(stats.slice(7).map(({ file }) => fs.rm(file, { force: true })));
  return filename;
}
