const base = process.argv[2] ?? "http://127.0.0.1:3000";
const passcode = process.env.ADMIN_TEST_PASSWORD ?? process.env.ADMIN_BOOTSTRAP_PASSWORD;
if (!passcode) throw new Error("Set ADMIN_TEST_PASSWORD (initialized account) or ADMIN_BOOTSTRAP_PASSWORD for an empty test database.");
const changedPassword = "Integration-Changed-Password-2026!";
async function login() {
  const response = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: JSON.stringify({ action: "login", passcode }) });
  const data = await response.json() as { ok?: boolean; mustChangePassword?: boolean };
  const cookie = (response.headers.get("set-cookie") ?? "").split(";")[0];
  if (!response.ok || !data.ok || !cookie.startsWith("tp_admin=")) throw new Error(`Admin login failed (HTTP ${response.status}).`);
  return { cookie, mustChangePassword: data.mustChangePassword };
}
async function main() {
  const first = await login(); const oldCopy = await login();
  if (!first.mustChangePassword) throw new Error("Fresh bootstrap login did not require a password change.");
  const unauthorized = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: first.cookie } });
  if (unauthorized.status !== 401) throw new Error(`Bootstrap session could access admin data before password change (HTTP ${unauthorized.status}).`);
  const changed = await fetch(`${base}/api/admin/password`, { method: "POST", headers: { "content-type": "application/json", origin: base, cookie: first.cookie }, body: JSON.stringify({ currentPassword: passcode, newPassword: changedPassword, confirmPassword: changedPassword }) });
  if (!changed.ok) throw new Error(`Password change failed (HTTP ${changed.status}).`);
  const newCookie = (changed.headers.get("set-cookie") ?? "").split(";")[0];
  if (!newCookie.startsWith("tp_admin=")) throw new Error("Password change did not rotate the current session cookie.");
  const authorized = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: newCookie } });
  if (authorized.status !== 200) throw new Error(`Rotated session could not access admin API (HTTP ${authorized.status}).`);
  const stale = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: oldCopy.cookie } });
  if (stale.status !== 401) throw new Error(`Password change failed to invalidate a copied old session (HTTP ${stale.status}).`);
  const logout = await fetch(`${base}/api/admin/session`, { method: "POST", headers: { "content-type": "application/json", origin: base, cookie: newCookie }, body: JSON.stringify({ action: "logout" }) });
  const logoutBody = await logout.json() as { sessionInvalidated?: boolean };
  if (!logout.ok || !logoutBody.sessionInvalidated) throw new Error("Server-side logout revocation failed.");
  const revoked = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie: newCookie } });
  if (revoked.status !== 401) throw new Error("Revoked session retained access.");
  console.log("Admin session integration passed: bootstrap login, forced password change, protected route before/after change, stale-session invalidation, and server-side logout revocation.");
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Admin session integration failed."); process.exitCode = 1; });
