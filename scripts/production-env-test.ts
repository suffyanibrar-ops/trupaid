import { productionEnvironmentProblems } from "../src/lib/production-env";
const valid = { SQLITE_DATABASE_PATH: "/var/data/trupaid.sqlite", ADMIN_BOOTSTRAP_PASSWORD: "Bootstrap-Password-20!", ADMIN_SESSION_SECRET: "separate-session-key-32-characters-or-more-938421", TRUSTED_PROXY_HOPS: "1" };
const cases: [string, boolean][] = [
  ["valid SQLite Render configuration passes", productionEnvironmentProblems(valid).length === 0],
  ["missing persistent path and session secret are reported", (() => { const issues = productionEnvironmentProblems({}); return issues.some((x) => x.includes("SQLITE_DATABASE_PATH")) && issues.some((x) => x.includes("ADMIN_SESSION_SECRET")); })()],
  ["relative production database path is rejected", productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "./data/db.sqlite" }).some((x) => x.includes("SQLITE_DATABASE_PATH"))],
  ["persistent-disk path traversal is rejected", productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "/var/data/../tmp/ephemeral.sqlite" }).some((x) => x.includes("SQLITE_DATABASE_PATH"))],
  ["normalized path within the persistent mount is accepted", productionEnvironmentProblems({ ...valid, SQLITE_DATABASE_PATH: "/var/data/backups/../trupaid.sqlite" }).length === 0],
  ["short bootstrap password is rejected", productionEnvironmentProblems({ ...valid, ADMIN_BOOTSTRAP_PASSWORD: "short" }).some((x) => x.includes("ADMIN_BOOTSTRAP_PASSWORD"))],
  ["old PostgreSQL URL is rejected without echo", (() => { const value = "postgresql://private:secret@example/db"; const text = productionEnvironmentProblems({ ...valid, DATABASE_URL: value }).join(" "); return text.includes("DATABASE_URL") && !text.includes("secret"); })()],
  ["old admin passcode is rejected", productionEnvironmentProblems({ ...valid, ADMIN_PASSCODE: "legacy" }).some((x) => x.includes("ADMIN_PASSCODE"))],
  ["unset proxy hops use the conservative shared bucket", productionEnvironmentProblems({ ...valid, TRUSTED_PROXY_HOPS: undefined }).length === 0],
  ["malformed proxy configuration is rejected", productionEnvironmentProblems({ ...valid, TRUSTED_PROXY_HOPS: "0" }).some((x) => x.includes("TRUSTED_PROXY_HOPS"))],
  ["production noindex is rejected", productionEnvironmentProblems({ ...valid, ROBOTS_NOINDEX: "1" }).some((x) => x.includes("ROBOTS_NOINDEX"))],
];
for (const [name, passed] of cases) console.log(`${passed ? "✓" : "✗"} ${name}`);
const failed = cases.filter(([, passed]) => !passed).length;
console.log(`\n${cases.length - failed} passed, ${failed} failed`);
if (failed) process.exitCode = 1;
