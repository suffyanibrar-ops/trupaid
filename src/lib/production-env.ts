/** Production-only checks for deployment configuration. Never return or log secret values. */
export type ProductionEnvironment = Record<string, string | undefined>;

export function productionEnvironmentProblems(env: ProductionEnvironment): string[] {
  const problems: string[] = [];
  const passcode = env.ADMIN_PASSCODE ?? "";
  const sessionSecret = env.ADMIN_SESSION_SECRET ?? "";

  if (passcode.length < 16 || /^change[-_ ]?me/i.test(passcode)) {
    problems.push("ADMIN_PASSCODE must be a unique value of at least 16 characters");
  }
  if (sessionSecret.length < 32 || /^change[-_ ]?me/i.test(sessionSecret) || sessionSecret === passcode) {
    problems.push("ADMIN_SESSION_SECRET must be an independent value of at least 32 characters");
  }

  let validDatabaseUrl = false;
  try {
    const parsed = new URL(env.DATABASE_URL ?? "");
    validDatabaseUrl = ["postgres:", "postgresql:"].includes(parsed.protocol) && Boolean(parsed.hostname && parsed.pathname.length > 1);
  } catch {
    // Keep the diagnostic generic: DATABASE_URL itself can contain credentials.
  }
  if (!validDatabaseUrl) problems.push("DATABASE_URL must be a valid PostgreSQL connection URL");

  if (!/^[1-5]$/.test(env.TRUSTED_PROXY_HOPS ?? "")) {
    problems.push("TRUSTED_PROXY_HOPS must be the verified integer 1–5 for the sanitizing ingress");
  }
  if (env.ROBOTS_NOINDEX === "1") {
    problems.push("ROBOTS_NOINDEX must not be 1 on the production site");
  }

  return problems;
}
