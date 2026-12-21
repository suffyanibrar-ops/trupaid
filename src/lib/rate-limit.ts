import { NextResponse } from "next/server";

// In-memory safety net for single-process/local deployments. Configure a shared
// CDN/WAF or Redis-backed limiter for multi-instance production deployments.
const buckets = new Map<string, { hits: number; expires: number }>();
export function rateLimit(request: Request, name: string, limit: number, windowMs: number) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.expires <= now) {
    buckets.set(key, { hits: 1, expires: now + windowMs });
    return null;
  }
  bucket.hits += 1;
  if (bucket.hits <= limit) return null;
  return NextResponse.json({ ok: false, error: "Too many requests. Please wait and try again." }, {
    status: 429,
    headers: { "Retry-After": String(Math.max(1, Math.ceil((bucket.expires - now) / 1000))) },
  });
}
