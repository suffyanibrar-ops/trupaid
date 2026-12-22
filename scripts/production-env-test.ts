import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { assertAdminBootstrapAvailable, assertProductionSQLiteStorage, HOSTINGER_DATABASE_PATH, productionEnvironmentProblems } from "../src/lib/production-env";

const valid = { SQLITE_DATABASE_PATH: HOSTINGER_DATABASE_PATH, ADMIN_BOOTSTRAP_PASSWORD: "Bootstrap-Password-20!", ADMIN_SESSION_SECRET: "separate-session-key-32-characters-or-more-938421", TRUSTED_PROXY_HOPS: "1" };
const cases: [string, () => boolean | Promise<boolean>][] = [
  ["valid Hostinger SQLite configuration passes", () => productionEnvironmentProblems(valid).length === 0],
  ["empty production DB refuses to start without admin bootstrap password", () => { assert.throws(() => assertAdminBootstrapAvailable(false, undefined, true), /ADMIN_BOOTSTRAP_PASSWORD is required/); return true; }],
  ["empty production DB permits configured admin bootstrap", () => { assertAdminBootstrapAvailable(false, valid.ADMIN_BOOTSTRAP_PASSWORD, true); return true; }],
  ["existing production admin survives after bootstrap secret removal", () => { assertAdminBootstrapAvailable(true, undefined, true); return true; }],
  ["missing persistent path and session secret are reported", () => { const issues = productionEnvironmentProblems({}); return issues.some((x) => x.includes("SQLITE_DATABASE_PATH")) && issues.some((x) => x.includes("ADMIN_SESSION_SECRET")); }],
  ["old Render database path is rejected", () => productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "/var/data/trupaid.sqlite" }).some((x) => x.includes("SQLITE_DATABASE_PATH"))],
  ["relative production database path is rejected", () => productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "./data/db.sqlite" }).some((x) => x.includes("SQLITE_DATABASE_PATH"))],
  ["persistent path traversal is rejected", () => productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "/var/lib/trupaid/../tmp/ephemeral.sqlite" }).some((x) => x.includes("SQLITE_DATABASE_PATH"))],
  ["short bootstrap password is rejected", () => productionEnvironmentProblems({ ...valid, ADMIN_BOOTSTRAP_PASSWORD: "short" }).some((x) => x.includes("ADMIN_BOOTSTRAP_PASSWORD"))],
  ["old PostgreSQL URL is rejected without echo", () => { const value = "postgresql://private:secret@example/db"; const text = productionEnvironmentProblems({ ...valid, DATABASE_URL: value }).join(" "); return text.includes("DATABASE_URL") && !text.includes("secret"); }],
  ["old admin passcode is rejected", () => productionEnvironmentProblems({ ...valid, ADMIN_PASSCODE: "legacy" }).some((x) => x.includes("ADMIN_PASSCODE"))],
  ["unset proxy hops use conservative shared bucket", () => productionEnvironmentProblems({ ...valid, TRUSTED_PROXY_HOPS: undefined }).length === 0],
  ["malformed proxy configuration is rejected", () => productionEnvironmentProblems({ ...valid, TRUSTED_PROXY_HOPS: "0" }).some((x) => x.includes("TRUSTED_PROXY_HOPS"))],
  ["production noindex is rejected", () => productionEnvironmentProblems({ ...valid, ROBOTS_NOINDEX: "1" }).some((x) => x.includes("ROBOTS_NOINDEX"))],
  ["pre-existing owned private Hostinger directory passes storage guard", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-"));
    try { await fs.chmod(temp, 0o700); await fs.mkdir(path.join(temp, "backups"), { mode: 0o700 }); assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }); return true; }
    finally { await fs.rm(temp, { recursive: true, force: true }); }
  }],
  ["missing production directory is rejected without creating it", async () => {
    const parent = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-missing-")); const missing = path.join(parent, "not-created");
    try { assert.throws(() => assertProductionSQLiteStorage(path.join(missing, "trupaid.sqlite"), { rootDirectory: missing }), /missing or inaccessible/); return !(await fs.stat(missing).catch(() => null)); }
    finally { await fs.rm(parent, { recursive: true, force: true }); }
  }],
  ["missing backups directory is rejected without creating one", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-no-backups-"));
    try { assert.throws(() => assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }), /backup directory.*missing/i); return !(await fs.stat(path.join(temp, "backups")).catch(() => null)); }
    finally { await fs.rm(temp, { recursive: true, force: true }); }
  }],
  ["directory without owner write permission is rejected", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-readonly-"));
    try { await fs.mkdir(path.join(temp, "backups"), { mode: 0o700 }); await fs.chmod(temp, 0o500); assert.throws(() => assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }), /mode 0700/); return true; }
    finally { await fs.chmod(temp, 0o700); await fs.rm(temp, { recursive: true, force: true }); }
  }],
  ["group-readable production directory is rejected", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-group-"));
    try { await fs.mkdir(path.join(temp, "backups"), { mode: 0o700 }); await fs.chmod(temp, 0o750); assert.throws(() => assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }), /mode 0700/); return true; }
    finally { await fs.chmod(temp, 0o700); await fs.rm(temp, { recursive: true, force: true }); }
  }],
  ["database symlinks are rejected", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-link-"));
    try { await fs.mkdir(path.join(temp, "backups"), { mode: 0o700 }); await fs.writeFile(path.join(temp, "outside.sqlite"), "not-a-database", { mode: 0o600 }); await fs.symlink(path.join(temp, "outside.sqlite"), path.join(temp, "trupaid.sqlite")); assert.throws(() => assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }), /regular file, not a symlink/); return true; }
    finally { await fs.rm(temp, { recursive: true, force: true }); }
  }],
  ["database with group/world permissions is rejected", async () => {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(), "trupaid-storage-mode-"));
    try { await fs.mkdir(path.join(temp, "backups"), { mode: 0o700 }); await fs.writeFile(path.join(temp, "trupaid.sqlite"), "placeholder", { mode: 0o644 }); await fs.chmod(path.join(temp, "trupaid.sqlite"), 0o644); assert.throws(() => assertProductionSQLiteStorage(path.join(temp, "trupaid.sqlite"), { rootDirectory: temp }), /mode 0600/); return true; }
    finally { await fs.rm(temp, { recursive: true, force: true }); }
  }],
];

async function main() {
  let failed = 0;
  for (const [name, test] of cases) {
    try { const result = await test(); if (!result) throw new Error("assertion returned false"); console.log(`✓ ${name}`); }
    catch (error) { failed++; console.error(`✗ ${name}: ${error instanceof Error ? error.message : "failed"}`); }
  }
  console.log(`\n${cases.length - failed} passed, ${failed} failed`);
  if (failed) process.exitCode = 1;
}
void main();
