/** Validate high-risk credentials when the production server starts, not during static build. */
export async function register() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;
  const passcode = process.env.ADMIN_PASSCODE ?? "";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (passcode.length < 16 || /^change[-_ ]?me/i.test(passcode)) {
    throw new Error("Production startup blocked: configure a unique ADMIN_PASSCODE of at least 16 characters.");
  }
  if (sessionSecret.length < 32 || /^change[-_ ]?me/i.test(sessionSecret) || sessionSecret === passcode) {
    throw new Error("Production startup blocked: configure an independent ADMIN_SESSION_SECRET of at least 32 characters.");
  }
  if (process.env.VERCEL_ENV === "production" && process.env.ROBOTS_NOINDEX === "1") {
    throw new Error("Production startup blocked: ROBOTS_NOINDEX must not be enabled for production deployment.");
  }
  const databaseUrl = process.env.DATABASE_URL ?? "";
  let validDatabaseUrl = false;
  try {
    const parsed = new URL(databaseUrl);
    validDatabaseUrl = ["postgres:", "postgresql:"].includes(parsed.protocol) && Boolean(parsed.hostname && parsed.pathname.length > 1);
  } catch {
    validDatabaseUrl = false;
  }
  if (!validDatabaseUrl) {
    throw new Error("Production startup blocked: configure DATABASE_URL with a valid PostgreSQL connection URL.");
  }
  const trustedProxyHops = process.env.TRUSTED_PROXY_HOPS ?? "";
  if (!/^[1-5]$/.test(trustedProxyHops)) {
    throw new Error("Production startup blocked: configure TRUSTED_PROXY_HOPS for a proxy that sanitizes X-Forwarded-For.");
  }
}
