import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "tp_admin";
const MAX_AGE = 60 * 60 * 8;
function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  return value;
}
function signature(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function issueAdminSession() {
  const payload = `${Date.now()}`;
  return `${payload}.${signature(payload)}`;
}
export function verifyAdminSession(token?: string) {
  try {
    if (!token) return false;
    const [payload, mac, extra] = token.split(".");
    if (!payload || !mac || extra) return false;
    const issued = Number(payload);
    if (!Number.isSafeInteger(issued) || issued > Date.now() || Date.now() - issued > MAX_AGE * 1000) return false;
    const expected = Buffer.from(signature(payload));
    const actual = Buffer.from(mac);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
export async function isAdminAuthenticated() {
  const jar = await cookies();
  return verifyAdminSession(jar.get(COOKIE)?.value);
}
export const adminCookie = COOKIE;
export const adminSessionMaxAge = MAX_AGE;

// Best-effort per-process login throttling. Production serverless deployments should
// additionally enforce a shared edge/WAF rate limit.
const attempts = new Map<string, { count: number; resetAt: number }>();
export function allowLoginAttempt(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60_000 });
    return true;
  }
  if (current.count >= 5) return false;
  current.count += 1;
  return true;
}
export function matchesPasscode(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
