import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { ensureSchema } from "@/db/ensure";

const buckets = new Map<string, { hits: number; expires: number }>();
/**
 * Client identity is only read from forwarding headers when the operator has
 * explicitly configured the number of trusted reverse-proxy hops. Otherwise all
 * requests share a conservative anonymous bucket: spoofable client headers are
 * never treated as an authenticated source IP.
 */
export function requestRateLimitIdentity(request: Request) {
  const trustedHops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "0", 10);
  if (!Number.isInteger(trustedHops) || trustedHops < 1 || trustedHops > 5) return "anonymous";
  const chain = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()) ?? [];
  if (chain.length < trustedHops) return "anonymous";
  // Operator configures the hop count for the proxy-sanitized X-Forwarded-For chain.
  const candidate = chain[chain.length - trustedHops];
  // Only accept canonical IPv4/IPv6-looking values; never use raw header text as a key.
  if (!candidate || candidate.length > 64 || !/^[0-9a-fA-F:.]+$/.test(candidate)) return "anonymous";
  return candidate.toLowerCase();
}

function limitedResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { ok: false, error: "Too many requests. Please wait and try again." },
    { status: 429, headers: { "Retry-After": String(Math.max(1, retryAfterSeconds)) } },
  );
}

/** Shared atomic PostgreSQL window in deployed multi-instance environments. */
async function sharedLimit(key: string, limit: number, windowMs: number) {
  await ensureSchema();
  const hashedKey = createHash("sha256").update(key).digest("hex");
  const seconds = Math.ceil(windowMs / 1000);
  const result = await db.execute(sql`
    INSERT INTO api_rate_limits (bucket_key, hits, window_started)
    VALUES (${hashedKey}, 1, now())
    ON CONFLICT (bucket_key) DO UPDATE SET
      hits = CASE
        WHEN api_rate_limits.window_started <= now() - make_interval(secs => ${seconds}) THEN 1
        ELSE LEAST(api_rate_limits.hits + 1, ${limit + 1})
      END,
      window_started = CASE
        WHEN api_rate_limits.window_started <= now() - make_interval(secs => ${seconds}) THEN now()
        ELSE api_rate_limits.window_started
      END,
      updated_at = now()
    RETURNING hits, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (api_rate_limits.window_started + make_interval(secs => ${seconds}) - now()))))::int AS retry_after
  `);
  const row = result.rows[0] as { hits: number; retry_after: number } | undefined;
  if (!row) throw new Error("Rate limit storage did not return an outcome.");
  // Opportunistic bounded cleanup; cleanup failure never weakens/blocks the current decision.
  if (Math.random() < 0.01) {
    void db.execute(sql`DELETE FROM api_rate_limits WHERE updated_at < now() - interval '24 hours'`).catch(() => undefined);
    void db.execute(sql`DELETE FROM admin_session_revocations WHERE expires_at <= now()`).catch(() => undefined);
  }
  return { allowed: Number(row.hits) <= limit, retryAfter: Number(row.retry_after) };
}

/**
 * Database-backed in production (shared across app instances); bounded in-memory
 * fallback is deliberately limited to development/test where no database exists.
 */
export async function rateLimit(request: Request, name: string, limit: number, windowMs: number) {
  const key = `${name}:${requestRateLimitIdentity(request)}`;
  if (hasDatabase) {
    try {
      const result = await sharedLimit(key, limit, windowMs);
      return result.allowed ? null : limitedResponse(result.retryAfter);
    } catch (error) {
      console.error("[rate-limit] shared limiter unavailable", error instanceof Error ? error.message : "unknown error");
      return NextResponse.json({ ok: false, error: "Request protection is temporarily unavailable. Please retry shortly." }, { status: 503 });
    }
  }
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, error: "Request protection is not configured." }, { status: 503 });
  }
  const now = Date.now();
  // Bound test/dev memory usage; expired entries are removed opportunistically.
  if (buckets.size > 10_000) {
    for (const [entry, bucket] of buckets) if (bucket.expires <= now) buckets.delete(entry);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.expires <= now) {
    buckets.set(key, { hits: 1, expires: now + windowMs });
    return null;
  }
  bucket.hits += 1;
  if (bucket.hits <= limit) return null;
  return limitedResponse(Math.ceil((bucket.expires - now) / 1000));
}
