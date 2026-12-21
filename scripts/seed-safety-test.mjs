import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const run = (env) => spawnSync(process.execPath, ["scripts/seed.mjs"], {
  encoding: "utf8",
  env: { ...process.env, ...env },
  timeout: 5_000,
});

const production = run({ NODE_ENV: "production", DATABASE_URL: "postgres://u:p@127.0.0.1:5432/app_db", ALLOW_DEMO_SEED: "YES_I_UNDERSTAND" });
assert.notEqual(production.status, 0, "production seeding must fail");
assert.match(production.stderr, /NODE_ENV=production/);

const noConsent = run({ NODE_ENV: "development", DATABASE_URL: "postgres://u:p@127.0.0.1:5432/app_db", ALLOW_DEMO_SEED: "" });
assert.notEqual(noConsent.status, 0, "seed must require explicit authorization");
assert.match(noConsent.stderr, /ALLOW_DEMO_SEED/);

const remote = run({ NODE_ENV: "development", DATABASE_URL: "postgres://u:p@prod.example.com:5432/app_db", ALLOW_DEMO_SEED: "YES_I_UNDERSTAND" });
assert.notEqual(remote.status, 0, "seed must refuse remote databases");
assert.match(remote.stderr, /local app_db/);

console.log("3 passed, 0 failed — production, no-consent, and remote database seed guards");
