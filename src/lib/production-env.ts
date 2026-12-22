import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const HOSTINGER_DATA_DIRECTORY = "/var/lib/trupaid";
export const HOSTINGER_DATABASE_PATH = `${HOSTINGER_DATA_DIRECTORY}/trupaid.sqlite`;

/** Production-only checks; never include secret values in diagnostics. */
export type ProductionEnvironment = Record<string, string | undefined>;

export function isWithinPersistentDisk(candidate: string, root = HOSTINGER_DATA_DIRECTORY): boolean {
  if (!path.isAbsolute(candidate) || !path.isAbsolute(root)) return false;
  const normalizedRoot = path.resolve(/*turbopackIgnore: true*/ root);
  const normalizedCandidate = path.resolve(/*turbopackIgnore: true*/ candidate);
  const relative = path.relative(normalizedRoot, normalizedCandidate);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

/**
 * Validate that the production DB lives in the pre-provisioned Hostinger data
 * directory and can be opened by the non-root service account. Never creates
 * the directory or the database itself; the temporary probe is removed on exit.
 */
export function assertProductionSQLiteStorage(
  databasePath: string,
  options: { rootDirectory?: string; uid?: number; probe?: boolean } = {},
): void {
  const root = path.resolve(/*turbopackIgnore: true*/ options.rootDirectory ?? HOSTINGER_DATA_DIRECTORY);
  const filename = path.resolve(/*turbopackIgnore: true*/ databasePath);
  const uid = options.uid ?? process.getuid?.() ?? -1;
  if (uid <= 0) throw new Error("The production application must run as a non-root user.");
  if (!isWithinPersistentDisk(filename, root) || filename !== path.join(root, path.basename(HOSTINGER_DATABASE_PATH))) {
    throw new Error(`Production SQLITE_DATABASE_PATH must be ${HOSTINGER_DATABASE_PATH}.`);
  }

  let directory: fs.Stats;
  try { directory = fs.lstatSync(root); }
  catch { throw new Error(`Production SQLite directory ${root} is missing or inaccessible; refusing to create an ephemeral database.`); }
  if (!directory.isDirectory() || directory.isSymbolicLink()) throw new Error(`Production SQLite path ${root} must be a real directory, not a symlink.`);
  if (directory.uid !== uid) throw new Error(`Production SQLite directory ${root} must be owned by the application user.`);
  if ((directory.mode & 0o300) !== 0o300 || (directory.mode & 0o077) !== 0) {
    throw new Error(`Production SQLite directory ${root} must be owner-writable/searchable with mode 0700 or stricter.`);
  }
  let backups: fs.Stats;
  try { backups = fs.lstatSync(path.join(root, "backups")); }
  catch { throw new Error(`Production SQLite backup directory ${path.join(root, "backups")} is missing or inaccessible.`); }
  if (!backups.isDirectory() || backups.isSymbolicLink() || backups.uid !== uid || (backups.mode & 0o700) !== 0o700 || (backups.mode & 0o077) !== 0) {
    throw new Error(`Production SQLite backup directory ${path.join(root, "backups")} must be owned by the application user with mode 0700.`);
  }
  try { fs.accessSync(path.join(root, "backups"), fs.constants.R_OK | fs.constants.W_OK | fs.constants.X_OK); }
  catch { throw new Error(`Production SQLite backup directory ${path.join(root, "backups")} is not writable by the application user.`); }

  try {
    const database = fs.lstatSync(filename);
    if (!database.isFile() || database.isSymbolicLink()) throw new Error("Production SQLite database must be a regular file, not a symlink.");
    if (database.uid !== uid || (database.mode & 0o077) !== 0 || (database.mode & 0o600) !== 0o600) {
      throw new Error("Production SQLite database must be owned by the application user with mode 0600 or stricter.");
    }
    fs.accessSync(filename, fs.constants.R_OK | fs.constants.W_OK);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  if (options.probe === false) return;
  const probePath = path.join(root, `.write-check-${process.pid}-${randomBytes(8).toString("hex")}`);
  let descriptor: number | undefined;
  try {
    descriptor = fs.openSync(probePath, "wx", 0o600);
  } catch {
    throw new Error(`Production SQLite directory ${root} is not writable by the application user.`);
  } finally {
    if (descriptor !== undefined) fs.closeSync(descriptor);
    try { fs.unlinkSync(probePath); } catch { /* preserve the primary error; permissions checks already failed closed */ }
  }
}

export function assertAdminBootstrapAvailable(
  hasExistingCredential: boolean,
  bootstrapPassword: string | undefined,
  production = process.env.NODE_ENV === "production",
): void {
  if (production && !hasExistingCredential && !bootstrapPassword) {
    throw new Error("ADMIN_BOOTSTRAP_PASSWORD is required to initialize an empty production database.");
  }
}

export function productionEnvironmentProblems(env: ProductionEnvironment): string[] {
  const problems: string[] = [];
  const secret = env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 32 || /^change[-_ ]?me/i.test(secret)) problems.push("ADMIN_SESSION_SECRET must be an independent random value of at least 32 characters");
  const dbPath = env.SQLITE_DATABASE_PATH?.trim() ?? "";
  if (dbPath !== HOSTINGER_DATABASE_PATH) problems.push(`SQLITE_DATABASE_PATH must be ${HOSTINGER_DATABASE_PATH}`);
  if (env.ADMIN_BOOTSTRAP_PASSWORD && (env.ADMIN_BOOTSTRAP_PASSWORD.length < 12 || env.ADMIN_BOOTSTRAP_PASSWORD.length > 128)) problems.push("ADMIN_BOOTSTRAP_PASSWORD must be 12–128 characters when initializing an empty database");
  const proxyHops = env.TRUSTED_PROXY_HOPS?.trim() ?? "";
  if (proxyHops && !/^[1-5]$/.test(proxyHops)) problems.push("TRUSTED_PROXY_HOPS must be a verified integer 1–5; leave it unset to use the shared anonymous rate-limit bucket");
  if (env.ROBOTS_NOINDEX === "1") problems.push("ROBOTS_NOINDEX must not be 1 on the production site");
  if (env.DATABASE_URL) problems.push("DATABASE_URL is obsolete; configure SQLITE_DATABASE_PATH instead");
  if (env.ADMIN_PASSCODE) problems.push("ADMIN_PASSCODE is obsolete; admin passwords are stored as hashes in SQLite");
  return problems;
}
