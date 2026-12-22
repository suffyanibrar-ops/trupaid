# Security operation notes

## Admin authentication

Admin credentials are salted scrypt hashes in SQLite. `ADMIN_BOOTSTRAP_PASSWORD` is used only when the database has no credential; remove it after initialization and required password change. `ADMIN_SESSION_SECRET` must be independent and random (32+ characters), stored in a root-readable deployment environment file outside releases. Never put secrets in source, `.env.example`, build arguments, logs, or chat. Production rejects obsolete `ADMIN_PASSCODE` and `DATABASE_URL`.

## Hostinger deployment boundary

Target Ubuntu 24.04 / Hostinger KVM 2, Node.js 22, one `deploy` service user, systemd and Nginx. Next.js listens only on `127.0.0.1:3000`; firewall must not expose port 3000. Releases, secrets, SQLite and backups are separate: code under `/opt/trupaid/releases`, current symlink under `/opt/trupaid/current`, environment `/etc/trupaid/trupaid.env`, and persistent DB under `/var/lib/trupaid/trupaid.sqlite`. Provision directories/permissions before startup. No automatic deploy or DNS change is performed by this repository task.

Configure `TRUSTED_PROXY_HOPS` only after verifying Nginx overwrites forwarding headers; otherwise leave unset and use the conservative shared bucket. Keep a single instance because file-backed SQLite is not shared across hosts.

## SQLite durability and recovery

Production requires exactly `/var/lib/trupaid/trupaid.sqlite`. Startup rejects absent, unsafe, inaccessible or unwritable storage and must not create an ephemeral fallback. SQLite uses WAL, foreign keys, migrations, integrity checks and restricted file permissions. Startup/daily `VACUUM INTO` backups are held under `/var/lib/trupaid/backups`; they are not a substitute for protected off-host copies. Stop the service before restore, retain the pre-restore copy, and validate readiness/data after restart.

## Request and data handling

Public writes enforce validation, rate limits and same-origin checks. Server authorization is required on admin endpoints. Do not enter PHI into public forms. Patient lookup and payment APIs intentionally return HTTP 410 and must not be described as active functionality.
