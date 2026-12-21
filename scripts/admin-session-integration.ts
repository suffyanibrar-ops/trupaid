export {};

const base = process.argv[2] ?? "http://127.0.0.1:3000";
const passcode = process.env.ADMIN_PASSCODE;
if (!passcode) throw new Error("ADMIN_PASSCODE is required for the session integration test.");

async function main() {
  const origin = base;
  const login = await fetch(`${base}/api/admin/session`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ action: "login", passcode }),
  });
  const loginBody = await login.json() as { ok?: boolean };
  const setCookie = login.headers.get("set-cookie") ?? "";
  const cookie = setCookie.split(";")[0];
  if (!login.ok || !loginBody.ok || !cookie.startsWith("tp_admin=")) throw new Error(`Admin login failed (HTTP ${login.status}).`);

  const authorized = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie } });
  if (authorized.status !== 200) throw new Error(`A fresh session could not access admin leads (HTTP ${authorized.status}).`);

  const logout = await fetch(`${base}/api/admin/session`, {
    method: "POST",
    headers: { "content-type": "application/json", origin, cookie },
    body: JSON.stringify({ action: "logout" }),
  });
  const logoutBody = await logout.json() as { sessionInvalidated?: boolean };
  if (!logout.ok || logoutBody.sessionInvalidated !== true) throw new Error(`Server-side session revocation failed (HTTP ${logout.status}).`);

  const revoked = await fetch(`${base}/api/leads?page=1&limit=10`, { headers: { cookie } });
  if (revoked.status !== 401) throw new Error(`Revoked session still has admin access (HTTP ${revoked.status}).`);
  console.log("Admin session integration passed: login, protected lead access, database revocation, and rejection of copied cookie.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Admin session integration failed.");
  process.exitCode = 1;
});
