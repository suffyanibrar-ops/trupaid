import { scryptSync, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import { databaseFilePath } from "@/db";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { client, db } from "@/db";
import { adminCredentials } from "@/db/schema";
import { assertAdminBootstrapAvailable } from "@/lib/production-env";

let initialization: Promise<void> | undefined;
const migrationDirectory = `${process.cwd()}/drizzle-sqlite`;
function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}
async function initialize() {
  await client.execute("PRAGMA journal_mode = WAL");
  await client.execute("PRAGMA foreign_keys = ON");
  await client.execute("PRAGMA busy_timeout = 5000");
  await migrate(db, { migrationsFolder: migrationDirectory });
  if (databaseFilePath) await fs.chmod(databaseFilePath, 0o600);
  const integrity = await client.execute("PRAGMA integrity_check");
  if (String(integrity.rows[0]?.integrity_check) !== "ok") throw new Error("SQLite integrity check failed.");
  const foreignKeys = await client.execute("PRAGMA foreign_key_check");
  if (foreignKeys.rows.length) throw new Error("SQLite foreign-key integrity check failed.");

  const [existing] = await db.select({ id: adminCredentials.id }).from(adminCredentials).limit(1);
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  assertAdminBootstrapAvailable(Boolean(existing), password);
  if (!existing && password) {
    await db.insert(adminCredentials).values({ passwordHash: hashPassword(password), mustChangePassword: true });
  }
}
export async function ensureSchema() {
  initialization ??= initialize().catch((error) => { initialization = undefined; throw error; });
  return initialization;
}
