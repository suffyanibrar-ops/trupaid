import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { ensureSchema } from "@/db/ensure";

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
function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export function issueAdminSession() {
  const payload = `${Date.now()}.${randomBytes(16).toString("base64url")}`;
  return `${payload}.${signature(payload)}`;
}
export function verifyAdminSession(token?: string) {
  try {
    if (!token || token.length > 256) return false;
    const [issuedText, nonce, mac, extra] = token.split(".");
    if (!issuedText || !nonce || !mac || extra || !/^[A-Za-z0-9_-]{20,30}$/.test(nonce)) return false;
    const issued = Number(issuedText);
    if (!Number.isSafeInteger(issued) || issued > Date.now() || Date.now() - issued > MAX_AGE * 1000) return false;
    const payload = `${issuedText}.${nonce}`;
    const expected = Buffer.from(signature(payload));
    const actual = Buffer.from(mac);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!verifyAdminSession(token)) return false;
  if (!hasDatabase) return process.env.NODE_ENV !== "production";
  try {
    await ensureSchema();
    const revoked = await db.execute(sql`SELECT 1 FROM admin_session_revocations WHERE token_hash = ${tokenHash(token!)} AND expires_at > now() LIMIT 1`);
    return revoked.rows.length === 0;
  } catch {
    // Fail closed when production cannot verify revocation state.
    return process.env.NODE_ENV !== "production";
  }
}

export async function revokeAdminSession(token?: string) {
  if (!token || !verifyAdminSession(token) || !hasDatabase) return false;
  const issued = Number(token.split(".")[0]);
  await ensureSchema();
  await db.execute(sql`
    INSERT INTO admin_session_revocations (token_hash, expires_at)
    VALUES (${tokenHash(token)}, ${new Date(issued + MAX_AGE * 1000).toISOString()})
    ON CONFLICT (token_hash) DO NOTHING
  `);
  return true;
}

export const adminCookie = COOKIE;
export const adminSessionMaxAge = MAX_AGE;
export function matchesPasscode(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
