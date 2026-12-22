import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { ensureSchema } from "@/db/ensure";
import { adminAuditLogs, adminCredentials, adminSessionRevocations } from "@/db/schema";
const scryptAsync = promisify(scrypt);
const COOKIE = "tp_admin";
const MAX_AGE = 60 * 60 * 8;
function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  return value;
}
function signature(payload: string) { return createHmac("sha256", secret()).update(payload).digest("base64url"); }
function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function issueAdminSession(authVersion = 0) {
  const payload = `${Date.now()}.${authVersion}.${randomBytes(16).toString("base64url")}`;
  return `${payload}.${signature(payload)}`;
}
export function verifyAdminSession(token?: string) {
  try {
    if (!token || token.length > 256) return false;
    const [issuedText, versionText, nonce, mac, extra] = token.split(".");
    if (!issuedText || !versionText || !nonce || !mac || extra || !/^\d+$/.test(versionText) || !/^[A-Za-z0-9_-]{20,30}$/.test(nonce)) return false;
    const issued = Number(issuedText);
    if (!Number.isSafeInteger(issued) || issued > Date.now() || Date.now() - issued > MAX_AGE * 1000) return false;
    const payload = `${issuedText}.${versionText}.${nonce}`;
    const expected = Buffer.from(signature(payload)); const actual = Buffer.from(mac);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
export function tokenAuthVersion(token: string) { return Number(token.split(".")[1]); }
export async function isAdminSessionValid() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!verifyAdminSession(token)) return false;
  try {
    await ensureSchema();
    const [credential] = await db.select({ authVersion: adminCredentials.authVersion }).from(adminCredentials).limit(1);
    if (!credential || credential.authVersion !== tokenAuthVersion(token!)) return false;
    const [revoked] = await db.select({ tokenHash: adminSessionRevocations.tokenHash }).from(adminSessionRevocations).where(and(eq(adminSessionRevocations.tokenHash, tokenHash(token!)), gt(adminSessionRevocations.expiresAt, new Date()))).limit(1);
    return !revoked;
  } catch { return false; }
}
export async function isAdminAuthenticated() {
  if (!(await isAdminSessionValid())) return false;
  const [credential] = await db.select({ mustChangePassword: adminCredentials.mustChangePassword }).from(adminCredentials).limit(1);
  return credential?.mustChangePassword === false;
}
export async function revokeAdminSession(token?: string) {
  if (!token || !verifyAdminSession(token)) return false;
  const issued = Number(token.split(".")[0]); await ensureSchema();
  await db.transaction(async (tx) => {
    await tx.insert(adminSessionRevocations).values({ tokenHash: tokenHash(token), expiresAt: new Date(issued + MAX_AGE * 1000) }).onConflictDoNothing();
    await tx.insert(adminAuditLogs).values({ action: "admin.logout", entity: "admin_session", details: "Session revoked." });
  });
  return true;
}
export async function hashAdminPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await scryptAsync(password, salt, 64) as Buffer;
  return `scrypt$${salt}$${key.toString("hex")}`;
}
export async function verifyAdminPassword(password: string, encoded: string) {
  const [algorithm, salt, hash] = encoded.split("$");
  if (algorithm !== "scrypt" || !salt || !/^[a-f0-9]{128}$/i.test(hash ?? "")) return false;
  const candidate = await scryptAsync(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
export const adminCookie = COOKIE;
export const adminSessionMaxAge = MAX_AGE;
export function matchesPasscode(a: string, b: string) { const left = Buffer.from(a); const right = Buffer.from(b); return left.length === right.length && timingSafeEqual(left, right); }
