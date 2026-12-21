import { issueAdminSession, matchesPasscode, verifyAdminSession } from "../src/lib/admin-auth";

const originalSecret = process.env.ADMIN_SESSION_SECRET;
const originalNow = Date.now;
process.env.ADMIN_SESSION_SECRET = "test-session-secret-only-not-production-0123456789abcdef";
const checks: [string, boolean][] = [];
try {
  const first = issueAdminSession();
  const second = issueAdminSession();
  checks.push(["issued session token verifies", verifyAdminSession(first)]);
  checks.push(["session nonce prevents same-millisecond token reuse", first !== second]);
  checks.push(["tampered signature is rejected", !verifyAdminSession(`${first.slice(0, -1)}x`)]);
  checks.push(["malformed and oversized token rejected", !verifyAdminSession("x".repeat(300))]);
  checks.push(["passcode comparison accepts equal input", matchesPasscode("same-secret", "same-secret")]);
  checks.push(["passcode comparison rejects mismatch", !matchesPasscode("wrong", "same-secret")]);
  const issuedAt = Date.now();
  Date.now = () => issuedAt + 8 * 60 * 60 * 1000 + 1;
  checks.push(["expired session token is rejected", !verifyAdminSession(first)]);
} finally {
  Date.now = originalNow;
  if (originalSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
  else process.env.ADMIN_SESSION_SECRET = originalSecret;
}
for (const [name, passed] of checks) console.log(`${passed ? "✓" : "✗"} ${name}`);
const failures = checks.filter(([, passed]) => !passed).length;
console.log(`\n${checks.length - failures} passed, ${failures} failed`);
if (failures) process.exitCode = 1;
