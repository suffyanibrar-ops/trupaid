import "dotenv/config";
import type { Config } from "drizzle-kit";

export default {
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle-sqlite",
  dbCredentials: { url: `file:${process.env.SQLITE_DATABASE_PATH?.trim() || "./data/trupaid.sqlite"}` },
  strict: true,
  verbose: true,
} satisfies Config;
