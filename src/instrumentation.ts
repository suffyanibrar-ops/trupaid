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
  const trustedProxyHops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "", 10);
  if (!Number.isInteger(trustedProxyHops) || trustedProxyHops < 1 || trustedProxyHops > 5) {
    throw new Error("Production startup blocked: configure TRUSTED_PROXY_HOPS for a proxy that sanitizes X-Forwarded-For.");
  }
}
