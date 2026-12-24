import { requestRateLimitIdentity } from "../src/lib/rate-limit";
import { isSameOriginRequest, isSecureRequest, readJsonObject, safePublicPath } from "../src/lib/request-validation";

const original = process.env.TRUSTED_PROXY_HOPS;
const checks: [string, boolean][] = [];
async function run() {
  try {
    delete process.env.TRUSTED_PROXY_HOPS;
    checks.push(["ignores spoofable forwarding headers by default", requestRateLimitIdentity(new Request("https://unit.test", { headers: { "x-forwarded-for": "203.0.113.9" } })) === "anonymous"]);
    process.env.TRUSTED_PROXY_HOPS = "1";
    checks.push(["uses configured proxy-sanitized address", requestRateLimitIdentity(new Request("https://unit.test", { headers: { "x-forwarded-for": "203.0.113.9" } })) === "203.0.113.9"]);
    checks.push(["rejects malformed proxy value", requestRateLimitIdentity(new Request("https://unit.test", { headers: { "x-forwarded-for": "attacker, 203.0.113.9/evil" } })) === "anonymous"]);
    process.env.TRUSTED_PROXY_HOPS = "1junk";
    checks.push(["rejects malformed and partially numeric trust configuration", requestRateLimitIdentity(new Request("https://unit.test", { headers: { "x-forwarded-for": "203.0.113.9" } })) === "anonymous"]);
  } finally {
    if (original === undefined) delete process.env.TRUSTED_PROXY_HOPS;
    else process.env.TRUSTED_PROXY_HOPS = original;
  }

  checks.push(["secure requests detect direct HTTPS", isSecureRequest(new Request("https://unit.test/api/admin"))]);
  checks.push(["plain HTTP is never treated as secure", !isSecureRequest(new Request("http://unit.test/api/admin"))]);
  checks.push(["trusted TLS proxy HTTPS is recognized", isSecureRequest(new Request("http://unit.test/api/admin", { headers: { "x-forwarded-proto": "https" } }))]);
  checks.push(["proxy-reported HTTP remains insecure", !isSecureRequest(new Request("https://unit.test/api/admin", { headers: { "x-forwarded-proto": "http" } }))]);
  checks.push(["same-origin cookie mutation accepted", isSameOriginRequest(new Request("https://unit.test/api/admin", { method: "POST", headers: { host: "unit.test", origin: "https://unit.test" } }))]);
  checks.push(["cross-origin and missing-origin mutation rejected", !isSameOriginRequest(new Request("https://unit.test/api/admin", { method: "POST", headers: { host: "unit.test", origin: "https://evil.test" } })) && !isSameOriginRequest(new Request("https://unit.test/api/admin", { method: "POST", headers: { host: "unit.test" } }))]);
  checks.push(["public path strips query and fragment", safePublicPath("/contact?source=test#form") === "/contact"]);
  checks.push(["rejects admin and API tracking paths", safePublicPath("/admin") === null && safePublicPath("/api/leads") === null]);
  checks.push(["rejects external and backslash paths", safePublicPath("//evil.example") === null && safePublicPath("/\\evil") === null]);
  checks.push(["accepts bounded JSON object", (await readJsonObject(new Request("https://unit.test", { method: "POST", body: JSON.stringify({ ok: true }) })))?.ok === true]);
  checks.push(["rejects JSON arrays and malformed JSON", await readJsonObject(new Request("https://unit.test", { method: "POST", body: "[]" })) === null && await readJsonObject(new Request("https://unit.test", { method: "POST", body: "{" })) === null]);
  checks.push(["rejects oversized request body", await readJsonObject(new Request("https://unit.test", { method: "POST", body: JSON.stringify({ text: "x".repeat(500) }) }), 64) === null]);

  for (const [name, passed] of checks) console.log(`${passed ? "✓" : "✗"} ${name}`);
  const failures = checks.filter(([, passed]) => !passed).length;
  console.log(`\n${checks.length - failures} passed, ${failures} failed`);
  if (failures) process.exitCode = 1;
}

void run().catch((error) => {
  console.error("Security smoke test failed to run:", error instanceof Error ? error.message : "unknown error");
  process.exitCode = 1;
});
