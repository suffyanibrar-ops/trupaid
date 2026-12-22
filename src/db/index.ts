import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { assertProductionSQLiteStorage, HOSTINGER_DATABASE_PATH } from "@/lib/production-env";

const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";

function resolveDatabaseUrl() {
  // Build/prerender must never create or mutate a deployable database file.
  if (isProductionBuild) return "file::memory:";

  const configured = process.env.SQLITE_DATABASE_PATH?.trim();
  const filename = path.resolve(/*turbopackIgnore: true*/ configured || "./data/trupaid.sqlite");
  if (process.env.NODE_ENV === "production") {
    if (configured !== HOSTINGER_DATABASE_PATH || filename !== HOSTINGER_DATABASE_PATH) {
      throw new Error(`Production SQLITE_DATABASE_PATH must be ${HOSTINGER_DATABASE_PATH}.`);
    }
    assertProductionSQLiteStorage(filename);
  } else {
    fs.mkdirSync(path.dirname(filename), { recursive: true, mode: 0o700 });
  }
  return `file:${filename}`;
}

export const databaseUrl = resolveDatabaseUrl();
export const databaseFilePath = isProductionBuild ? null : path.resolve(databaseUrl.slice("file:".length));
export const hasDatabase = true;
const globalForDb = globalThis as typeof globalThis & { __trupaidSqlite?: ReturnType<typeof createClient> };
export const client = globalForDb.__trupaidSqlite ?? createClient({ url: databaseUrl });
if (!globalForDb.__trupaidSqlite) globalForDb.__trupaidSqlite = client;
export const db = drizzle(client, { schema });
