import { productionEnvironmentProblems } from "../src/lib/production-env";

const valid = {
  ADMIN_PASSCODE: "a-unique-admin-passcode-938421",
  ADMIN_SESSION_SECRET: "separate-session-key-32-characters-or-more-938421",
  DATABASE_URL: "postgresql://app:private@db.example.com:5432/trupaid",
  TRUSTED_PROXY_HOPS: "1",
};

const cases: [string, boolean][] = [
  ["valid Render production configuration passes", productionEnvironmentProblems(valid).length === 0],
  ["all missing required settings are named together", (() => {
    const issues = productionEnvironmentProblems({});
    return ["ADMIN_PASSCODE", "ADMIN_SESSION_SECRET", "DATABASE_URL", "TRUSTED_PROXY_HOPS"]
      .every((name) => issues.some((issue) => issue.includes(name))) && issues.length === 4;
  })()],
  ["short passcode is rejected", productionEnvironmentProblems({ ...valid, ADMIN_PASSCODE: "short" }).some((issue) => issue.includes("ADMIN_PASSCODE"))],
  ["equal session and admin secrets are rejected", productionEnvironmentProblems({ ...valid, ADMIN_SESSION_SECRET: valid.ADMIN_PASSCODE }).some((issue) => issue.includes("ADMIN_SESSION_SECRET"))],
  ["invalid database URL is rejected without echoing it", (() => {
    const secretUrl = "not-a-url-with-private-password";
    const issue = productionEnvironmentProblems({ ...valid, DATABASE_URL: secretUrl }).join(" ");
    return issue.includes("DATABASE_URL") && !issue.includes(secretUrl);
  })()],
  ["unverified proxy-hop values are rejected", productionEnvironmentProblems({ ...valid, TRUSTED_PROXY_HOPS: "0" }).some((issue) => issue.includes("TRUSTED_PROXY_HOPS"))],
  ["production noindex is rejected", productionEnvironmentProblems({ ...valid, ROBOTS_NOINDEX: "1" }).some((issue) => issue.includes("ROBOTS_NOINDEX"))],
];

for (const [name, passed] of cases) console.log(`${passed ? "✓" : "✗"} ${name}`);
const failed = cases.filter(([, passed]) => !passed).length;
console.log(`\n${cases.length - failed} passed, ${failed} failed`);
if (failed) process.exitCode = 1;
