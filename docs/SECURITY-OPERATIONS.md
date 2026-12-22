# Security operation notes

## Admin authentication

Admin credentials are stored in the SQLite `admin_credentials` table as random-salt scrypt hashes. `ADMIN_BOOTSTRAP_PASSWORD` is read only when the database has no admin credential; it is never served to browser code. Bootstrap login sets the mandatory-change flag. Admin APIs deny access until password change. The change endpoint requires same-origin POST, a valid current session and current password, matching confirmation, and a 12–128 character password containing upper/lowercase, a number and a symbol. It increments the credential auth generation, invalidating older sessions. Session cookies are signed with independent `ADMIN_SESSION_SECRET`, HTTP-only, SameSite Strict, secure in production, and expire after eight hours. Logout stores a SHA-256 token revocation in SQLite and fails closed if persistence is unavailable.

Configure `ADMIN_SESSION_SECRET` (32+ random characters) and one-time `ADMIN_BOOTSTRAP_PASSWORD` in a secret manager. Remove the bootstrap secret after first initialization and password change. Do not put either value in the repository, `.env.example`, logs, build arguments, or chat. Production rejects legacy `ADMIN_PASSCODE` and `DATABASE_URL` variables.

## Rate limiting and proxy identity

Rate limits are atomically persisted in SQLite, keyed by a SHA-256 hash, and share the same local persistent volume as the application. Because SQLite file storage is not shared across hosts, keep Render at one service instance. Configure `TRUSTED_PROXY_HOPS` only after confirming the ingress sanitizes/overwrites `X-Forwarded-For`; do not guess a hop count. If it is unset, all requests share a conservative anonymous bucket and no forwarded header is trusted. This fallback is safe but lowers availability under bursts or abuse.

## SQLite security, durability and recovery

Production requires `SQLITE_DATABASE_PATH` under `/var/data`; startup verifies an actual `/var/data` mount before creating the file and fails closed if it is absent. SQLite uses WAL and enforced foreign keys. Set restrictive ownership/permissions on the disk; use protected backups and an off-host copy. `VACUUM INTO` snapshots are integrity checked. Stop the app before restore; retain and protect the generated pre-restore copy. Validate after restart with `/api/ready`, table counts and authorized CRUD checks.

Render's `render.yaml` requests a 1 GB persistent disk at `/var/data`, but the repository cannot confirm that it is provisioned or mounted on the current live service. Verify in Render before serving production writes. Do not claim an ephemeral file is durable.

## Request and data handling

Public writes enforce validation, rate limits and same-origin checks. Server authorization is required on admin endpoints. Do not enter PHI into public forms. The patient lookup and payment APIs intentionally return HTTP 410 and must not be described as active functionality.
