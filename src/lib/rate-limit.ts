import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { client } from "@/db";
import { ensureSchema } from "@/db/ensure";

const buckets = new Map<string, { hits: number; expires: number }>();
export function requestRateLimitIdentity(request: Request) {
  const configuredHops = process.env.TRUSTED_PROXY_HOPS ?? "";
  if (!/^[1-5]$/.test(configuredHops)) return "anonymous";
  const hops = Number(configuredHops);
  const chain = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()) ?? [];
  if (chain.length < hops) return "anonymous";
  const candidate = chain[chain.length - hops];
  return candidate && candidate.length <= 64 && isIP(candidate) ? candidate.toLowerCase() : "anonymous";
}
function limitedResponse(retryAfter: number) {
  return NextResponse.json({ ok: false, error: "Too many requests. Please wait and try again." }, { status: 429, headers: { "Retry-After": String(Math.max(1, retryAfter)) } });
}
async function sharedLimit(key: string, limit: number, windowMs: number) {
  await ensureSchema();
  const now = Date.now();
  const bucketKey = createHash("sha256").update(key).digest("hex");
  const result = await client.execute({
    sql: `INSERT INTO api_rate_limits(bucket_key,hits,window_started,updated_at) VALUES(?,1,?,?) ON CONFLICT(bucket_key) DO UPDATE SET hits=CASE WHEN api_rate_limits.window_started <= excluded.window_started - ? THEN 1 ELSE MIN(api_rate_limits.hits + 1, ?) END, window_started=CASE WHEN api_rate_limits.window_started <= excluded.window_started - ? THEN excluded.window_started ELSE api_rate_limits.window_started END, updated_at=excluded.updated_at RETURNING hits, MAX(1, CAST(CEIL((window_started + ? - ?) / 1000.0) AS INTEGER)) AS retry_after`,
    args: [bucketKey, now, now, windowMs, limit + 1, windowMs, windowMs, now],
  });
  const row = result.rows[0];
  if (!row) throw new Error("Rate limit storage returned no decision");
  if (Math.random() < 0.01) {
    void client.execute({ sql: "DELETE FROM api_rate_limits WHERE updated_at < ?", args: [now - 86_400_000] }).catch(() => undefined);
    void client.execute({ sql: "DELETE FROM admin_session_revocations WHERE expires_at <= ?", args: [now] }).catch(() => undefined);
  }
  return { allowed: Number(row.hits) <= limit, retryAfter: Number(row.retry_after) };
}
export async function rateLimit(request: Request, name: string, limit: number, windowMs: number) {
  const key = `${name}:${requestRateLimitIdentity(request)}`;
  try {
    const result = await sharedLimit(key, limit, windowMs);
    return result.allowed ? null : limitedResponse(result.retryAfter);
  } catch (error) {
    console.error("[rate-limit] limiter unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false, error: "Request protection is temporarily unavailable. Please retry shortly." }, { status: 503 });
  }
}
