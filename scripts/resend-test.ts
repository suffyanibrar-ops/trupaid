import { escapeEmailText, resendStatus, sendTransactionalEmail, verifyResendWebhook } from "../src/lib/resend";
const saved = { key: process.env.RESEND_API_KEY, from: process.env.RESEND_FROM_EMAIL, secret: process.env.RESEND_WEBHOOK_SECRET };
const checks: [string, boolean][] = [];
async function main() {
  try {
    delete process.env.RESEND_API_KEY; delete process.env.RESEND_FROM_EMAIL;
    const missing = await sendTransactionalEmail({ to: "test@example.com", subject: "test", html: "<p>test</p>", idempotencyKey: "test" });
    checks.push(["missing credentials safely disable sending", !resendStatus().configured && !missing.ok && missing.reason === "not_configured"]);
    checks.push(["HTML text escaped", escapeEmailText("<hi & 'there'>") === "&lt;hi &amp; &#39;there&#39;&gt;"]);
    process.env.RESEND_WEBHOOK_SECRET = `whsec_${Buffer.from("mock-webhook-secret").toString("base64")}`;
    const raw = JSON.stringify({ type: "email.delivered" }); const id = "evt_test"; const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = await import("node:crypto").then(({ createHmac }) => createHmac("sha256", Buffer.from("mock-webhook-secret")).update(`${id}.${timestamp}.${raw}`).digest("base64"));
    checks.push(["valid signed webhook accepted", verifyResendWebhook(raw, { id, timestamp, signature: `v1,${signature}` })]);
    checks.push(["tampered webhook rejected", !verifyResendWebhook(`${raw}x`, { id, timestamp, signature: `v1,${signature}` })]);
    checks.push(["stale webhook rejected", !verifyResendWebhook(raw, { id, timestamp: String(Number(timestamp) - 600), signature: `v1,${signature}` })]);
  } finally {
    if (saved.key === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = saved.key;
    if (saved.from === undefined) delete process.env.RESEND_FROM_EMAIL; else process.env.RESEND_FROM_EMAIL = saved.from;
    if (saved.secret === undefined) delete process.env.RESEND_WEBHOOK_SECRET; else process.env.RESEND_WEBHOOK_SECRET = saved.secret;
  }
  for (const [name, passed] of checks) console.log(`${passed ? "✓" : "✗"} ${name}`);
  console.log(`${checks.filter(([, ok]) => ok).length}/${checks.length} passed`);
  if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
}
void main();
