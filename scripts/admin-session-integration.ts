const base = process.argv[2] ?? "http://127.0.0.1:3000";
const integrationOrigin = process.env.ADMIN_TEST_ORIGIN ?? base.replace(/^http:/, "https:");
const passcode = process.env.ADMIN_TEST_PASSWORD ?? process.env.ADMIN_BOOTSTRAP_PASSWORD;
if (!passcode) throw new Error("Set ADMIN_TEST_PASSWORD (initialized account) or ADMIN_BOOTSTRAP_PASSWORD for an empty test database.");
const changedPassword = "Integration-Changed-Password-2026!";
async function login() {
  const response = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https" }, body: JSON.stringify({ action: "login", passcode }) });
  const data = await response.json() as { ok?: boolean; mustChangePassword?: boolean };
  const setCookie = response.headers.get("set-cookie") ?? "";
  const cookie = setCookie.split(";")[0];
  if (!response.ok || !data.ok || !cookie.startsWith("tp_admin=") || !/;\s*secure/i.test(setCookie)) throw new Error(`Admin login failed or did not issue a Secure session cookie (HTTP ${response.status}).`);
  return { cookie, mustChangePassword: data.mustChangePassword };
}
async function main() {
  if (process.env.ADMIN_TEST_SKIP_HTTP_ONLY !== "1") {
    const httpLogin = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ action: "login", passcode }) });
    if (httpLogin.status !== 426 || httpLogin.headers.has("set-cookie")) throw new Error("Production admin login over plain HTTP was not safely rejected.");
  }
  const wrongPassword = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", "x-forwarded-for": "198.51.100.254" }, body: JSON.stringify({ action: "login", passcode: `${passcode}-wrong` }) });
  if (wrongPassword.status !== 401 || wrongPassword.headers.has("set-cookie")) throw new Error("Incorrect password was not rejected safely.");
  const first = await login(); const oldCopy = await login();
  if (!first.mustChangePassword) throw new Error("Fresh bootstrap login did not require a password change.");
  const unauthorized = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: first.cookie } });
  if (unauthorized.status !== 401) throw new Error(`Bootstrap session could access admin data before password change (HTTP ${unauthorized.status}).`);
  const changed = await fetch(`${base}/api/admin/password`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", cookie: first.cookie }, body: JSON.stringify({ currentPassword: passcode, newPassword: changedPassword, confirmPassword: changedPassword }) });
  if (!changed.ok) throw new Error(`Password change failed (HTTP ${changed.status}).`);
  const newCookie = (changed.headers.get("set-cookie") ?? "").split(";")[0];
  if (!newCookie.startsWith("tp_admin=")) throw new Error("Password change did not rotate the current session cookie.");
  const authorized = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: newCookie } });
  if (authorized.status !== 200) throw new Error(`Rotated session could not access admin API (HTTP ${authorized.status}).`);
  const adminHeaders = { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", cookie: newCookie };
  const timezone = await fetch(`${base}/api/admin/appointments`, { method: "POST", headers: adminHeaders, body: JSON.stringify({ kind: "timezone", timezone: "UTC" }) });
  if (!timezone.ok) throw new Error(`Admin could not save an explicit IANA timezone (HTTP ${timezone.status}).`);
  const noDuration = await fetch(`${base}/api/admin/appointments`, { method: "POST", headers: adminHeaders, body: JSON.stringify({ kind: "type", name: "Test type missing duration" }) });
  if (noDuration.status !== 422) throw new Error("Appointment type was accepted without an explicitly configured duration.");
  const type = await fetch(`${base}/api/admin/appointments`, { method: "POST", headers: adminHeaders, body: JSON.stringify({ kind: "type", name: "Integration appointment type", durationMinutes: 45 }) });
  if (type.status !== 201) throw new Error(`Admin appointment type configuration failed (HTTP ${type.status}).`);
  const window = await fetch(`${base}/api/admin/appointments`, { method: "POST", headers: adminHeaders, body: JSON.stringify({ kind: "window", weekday: 1, startMinute: 540, endMinute: 720 }) });
  if (window.status !== 201) throw new Error(`Admin availability window configuration failed (HTTP ${window.status}).`);
  const blackoutDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const blackout = await fetch(`${base}/api/admin/appointments`, { method: "POST", headers: adminHeaders, body: JSON.stringify({ kind: "blackout", localDate: blackoutDate, reason: "isolated test" }) });
  if (blackout.status !== 201) throw new Error(`Admin blackout configuration failed (HTTP ${blackout.status}).`);
  const stale = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: oldCopy.cookie } });
  if (stale.status !== 401) throw new Error(`Password change failed to invalidate a copied old session (HTTP ${stale.status}).`);
  const logout = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", cookie: newCookie }, body: JSON.stringify({ action: "logout" }) });
  const logoutBody = await logout.json() as { sessionInvalidated?: boolean };
  if (!logout.ok || !logoutBody.sessionInvalidated) throw new Error("Server-side logout revocation failed.");
  const revoked = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: newCookie } });
  if (revoked.status !== 401) throw new Error("Revoked session retained access.");
  const secondLogin = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https" }, body: JSON.stringify({ action: "login", passcode: changedPassword }) });
  const secondLoginBody = await secondLogin.json() as { ok?: boolean; mustChangePassword?: boolean };
  const secondCookie = (secondLogin.headers.get("set-cookie") ?? "").split(";")[0];
  if (!secondLogin.ok || !secondLoginBody.ok || secondLoginBody.mustChangePassword || !secondCookie.startsWith("tp_admin=")) throw new Error("Subsequent login with the changed password failed.");
  const secondLogout = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", cookie: secondCookie }, body: JSON.stringify({ action: "logout" }) });
  if (!secondLogout.ok) throw new Error("Second session logout failed.");
  // Keep this lockout assertion last so an anonymous/shared-IP test bucket cannot
  // block the successful-password and session lifecycle checks above.
  let rateLimited = false;
  for (let attempt = 1; attempt < 7; attempt++) {
    const response = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: integrationOrigin, "x-forwarded-proto": "https", "x-forwarded-for": "198.51.100.254" }, body: JSON.stringify({ action: "login", passcode: `${passcode}-wrong` }) });
    if (response.status === 429) { rateLimited = true; break; }
  }
  if (!rateLimited) throw new Error("Admin login rate limit did not activate after repeated incorrect passwords.");
  console.log(`Admin session integration passed: ${process.env.ADMIN_TEST_SKIP_HTTP_ONLY === "1" ? "isolated app flow with trusted HTTPS proxy indication (plain-HTTP production guard skipped)" : "HTTPS-only login and rejection"}, Secure cookie issuance, incorrect-password rejection, rate limiting, bootstrap login, forced password change, subsequent protected access, stale-session invalidation, and server-side logout revocation.`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Admin session integration failed."); process.exitCode = 1; });
