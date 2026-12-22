import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";
function persistentDiskIsMounted() {
  try {
    const mounts = fs.readFileSync("/proc/self/mountinfo", "utf8");
    return mounts.split("\n").some((line) => {
      const mountPoint = line.split(" ")[4]?.replace(/\\([0-7]{3})/g, (_match, octal: string) => String.fromCharCode(Number.parseInt(octal, 8)));
      return mountPoint === "/var/data";
    });
  } catch {
    return false;
  }
}

function resolveDatabaseUrl() {
  // Build/prerender must never create or mutate a deployable database file.
  if (isProductionBuild) return "file::memory:";

  const configured = process.env.SQLITE_DATABASE_PATH?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!configured || !path.isAbsolute(configured) || !configured.startsWith("/var/data/")) {
      throw new Error("Production SQLITE_DATABASE_PATH must be an absolute file path under /var/data.");
    }
    // Do not create a look-alike database on the container's ephemeral layer if the
    // persistent Render disk is absent or mounted elsewhere.
    if (!persistentDiskIsMounted()) throw new Error("Persistent storage is not mounted at /var/data; refusing to create a production SQLite database.");
  }
  const filename = path.resolve(/*turbopackIgnore: true*/ configured || "./data/trupaid.sqlite");
  fs.mkdirSync(path.dirname(filename), { recursive: true, mode: 0o700 });
  return `file:${filename}`;
}

export const databaseUrl = resolveDatabaseUrl();
export const databaseFilePath = isProductionBuild ? null : path.resolve(databaseUrl.slice("file:".length));
export const hasDatabase = true;
const globalForDb = globalThis as typeof globalThis & { __trupaidSqlite?: ReturnType<typeof createClient> };
export const client = globalForDb.__trupaidSqlite ?? createClient({ url: databaseUrl });
if (!globalForDb.__trupaidSqlite) globalForDb.__trupaidSqlite = client;
export const db = drizzle(client, { schema });
