import path from "node:path";

/** Production-only checks; never include secret values in diagnostics. */
export type ProductionEnvironment = Record<string, string | undefined>;

export function isWithinPersistentDisk(candidate: string): boolean {
  if (!path.isAbsolute(candidate)) return false;
  const relative = path.relative("/var/data", path.resolve(candidate));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
export function productionEnvironmentProblems(env: ProductionEnvironment): string[] {
  const problems: string[] = [];
  const secret = env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 32 || /^change[-_ ]?me/i.test(secret)) problems.push("ADMIN_SESSION_SECRET must be an independent random value of at least 32 characters");
  const dbPath = env.SQLITE_DATABASE_PATH?.trim() ?? "";
  if (!isWithinPersistentDisk(dbPath)) problems.push("SQLITE_DATABASE_PATH must be a database-file path under the mounted /var/data persistent disk");
  if (env.ADMIN_BOOTSTRAP_PASSWORD && (env.ADMIN_BOOTSTRAP_PASSWORD.length < 12 || env.ADMIN_BOOTSTRAP_PASSWORD.length > 128)) problems.push("ADMIN_BOOTSTRAP_PASSWORD must be 12–128 characters when initializing an empty database");
  const proxyHops = env.TRUSTED_PROXY_HOPS?.trim() ?? "";
  if (proxyHops && !/^[1-5]$/.test(proxyHops)) problems.push("TRUSTED_PROXY_HOPS must be a verified integer 1–5; leave it unset to use the shared anonymous rate-limit bucket");
  if (env.ROBOTS_NOINDEX === "1") problems.push("ROBOTS_NOINDEX must not be 1 on the production site");
  if (env.DATABASE_URL) problems.push("DATABASE_URL is obsolete; configure SQLITE_DATABASE_PATH instead");
  if (env.ADMIN_PASSCODE) problems.push("ADMIN_PASSCODE is obsolete; admin passwords are stored as hashes in SQLite");
  return problems;
}
