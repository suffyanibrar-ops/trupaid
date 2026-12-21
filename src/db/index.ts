import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

/**
 * Database client.
 *
 * IMPORTANT: this module must never throw at import time. Next.js evaluates route
 * and page modules during `next build` (including on Vercel), so a hard failure
 * here would break the build in environments that do not expose DATABASE_URL at
 * build time. Connection problems surface only when a query actually runs, and
 * every consumer in this app handles that gracefully.
 */
const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

export const hasDatabase = databaseUrl.length > 0;

/** Hosted Postgres providers usually require TLS; enable it when detectable. */
function needsSsl(url: string) {
  if (!url) return false;
  if (/[?&]sslmode=(require|verify-ca|verify-full)/i.test(url)) return true;
  return /neon\.tech|supabase\.(co|com)|vercel-storage\.com|render\.com|railway\.app|aws\.com|azure\.com|ondigitalocean\.com|timescale\.com|\.internal/i.test(
    url,
  );
}

function buildConfig(): PoolConfig {
  if (!hasDatabase) {
    // No connection string: keep the pool inert instead of throwing. Queries
    // will fail fast and be handled by the caller.
    return { connectionString: undefined, max: 1 };
  }

  const serverless =
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.NETLIFY);

  const config: PoolConfig = {
    connectionString: (() => {
      // Node-postgres lets URL sslmode override the explicit TLS object. Remove
      // that setting so certificate verification below is always enforced.
      try {
        const url = new URL(databaseUrl);
        url.searchParams.delete("sslmode");
        return url.toString();
      } catch {
        return databaseUrl;
      }
    })(),
    // Serverless functions should reuse a small number of connections.
    max: serverless ? 1 : 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    allowExitOnIdle: serverless,
  };

  if (needsSsl(databaseUrl)) {
    config.ssl = { rejectUnauthorized: true };
  }

  return config;
}

const globalForDb = globalThis as typeof globalThis & {
  __trupaidPool?: Pool;
};

export const pool: Pool = globalForDb.__trupaidPool ?? new Pool(buildConfig());

if (!globalForDb.__trupaidPool) {
  // Prevent an unhandled 'error' event from crashing a serverless invocation.
  pool.on("error", (error) => {
    console.error("[db] idle client error", error.message);
  });
  globalForDb.__trupaidPool = pool;
}

export const db = drizzle(pool);
