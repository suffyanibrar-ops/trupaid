# SQLite database operations

## Hostinger architecture and storage

The application uses Drizzle with local SQLite. Local development defaults to `./data/trupaid.sqlite`; production must use exactly `/var/lib/trupaid/trupaid.sqlite` on the VPS's provisioned persistent filesystem. Ubuntu 24.04 / Hostinger KVM 2 target is one Node.js 22 process running as non-root `deploy`, behind Nginx, listening only on `127.0.0.1:3000`. `/var/lib/trupaid` and its `backups/` subdirectory are created by an operator before service start, owned by `deploy`, and not inside deploy releases. Production fails closed when the directory/file is inaccessible, unsafe or unwritable; no ephemeral fallback is permitted.

Startup enables WAL, foreign keys and a 5-second busy timeout, applies the checked-in Drizzle migration journal, and checks SQLite plus foreign-key integrity. Builds/prerender use isolated in-memory SQLite and must not open or mutate the production DB. Existing data is retained by migrations; do not use `drizzle-kit push` or run multiple app instances against one file. Readiness is `/api/ready` and runs schema readiness checks.

## Migration and readiness

```sh
npm run db:generate
npm run db:migrate
npm run db:check
```

Review generated SQL and commit the migration plus `drizzle-sqlite/meta/_journal.json`. Do not execute migrations concurrently across releases/processes. Deployment must preserve the DB and migrations; release rollback changes application code only and never automatically restores the DB.

## Backup and restore

The service creates integrity-checked online `VACUUM INTO` snapshots under `/var/lib/trupaid/backups` at startup and every 24 hours, retaining the newest seven. This local backup is not disaster recovery: configure an encrypted, access-controlled off-host copy and retention, then test restores periodically.

Run `npm run db:backup` with the production env loaded as `deploy`. For restore, stop the service first, preserve the live database and sidecars, and run `npm run db:restore -- /absolute/path/to/backup.sqlite`. The restore requires the exact production target, refuses symlinks, validates integrity/foreign keys and required tables, keeps a timestamped pre-restore copy, stages a private file in the same directory, then atomically replaces the DB. Restart and verify `/api/ready`, key table counts and authorized CRUD. Protect all backup copies as sensitive data and never add them to Git.

## Fresh setup and bootstrap

For a truly new production DB only, `ADMIN_BOOTSTRAP_PASSWORD` is required in the protected service environment; startup fails closed without it. The app stores a salted scrypt hash and requires password change. Remove the bootstrap variable after initial setup/change. Do not place it in code, Git, logs or build arguments. No production service was modified or persistence verified as part of repository preparation.
