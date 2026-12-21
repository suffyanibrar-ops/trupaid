import "dotenv/config";
import type { Config } from "drizzle-kit";

/**
 * Drizzle config — reads DATABASE_URL from the environment so the same file works
 * locally, in CI, and on Vercel/Netlify/Render (no hardcoded credentials).
 */
const url =
  process.env.DATABASE_URL?.trim() || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

export default {
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url,
    // Hosted providers generally require TLS; drizzle-kit accepts `ssl` here.
    ...(/[?&]sslmode=(require|verify-ca|verify-full)/i.test(url) ||
    /neon\.tech|supabase\.(co|com)|vercel-storage\.com|render\.com|railway\.app|aws\.com/i.test(url)
      ? { ssl: "require" as const }
      : {}),
  },
  strict: false,
  verbose: false,
} satisfies Config;
