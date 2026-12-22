# SQLite database operations

## Architecture and storage

The application uses Drizzle ORM with `@libsql/client` and local SQLite. `SQLITE_DATABASE_PATH` selects the database file; local default is `./data/trupaid.sqlite`. Production must use an absolute path on a mounted persistent volume. The Render blueprint mounts one 1 GB disk at `/var/data` and configures `/var/data/trupaid.sqlite`; one application instance only. This is a repository configuration request, not evidence that the live service has that disk attached. Do not run the live service on its ephemeral filesystem.

On Node server start, `ensureSchema()` enables WAL, foreign keys and busy timeout; Drizzle's versioned migration runner applies pending migrations from `drizzle-sqlite/`; startup then runs SQLite integrity and foreign-key checks. In production, the DB module requires a path under `/var/data` and verifies `/var/data` is an actual mount before creating a DB file; otherwise startup fails closed. Builds use an in-memory DB so prerender cannot create a deployable DB. The migration journal is persistent and startup does not drop tables or clear records. Existing database data stays in place. For an already initialized database, changing `ADMIN_BOOTSTRAP_PASSWORD` does not reset the admin credential.

## Migration and readiness

```sh
npm run db:generate
npm run db:migrate
npm run db:check
```

Review generated SQL and commit the migration file plus `drizzle-sqlite/meta/_journal.json`. Startup invokes the same Drizzle migrator safely. `npm run db:check` runs migrations and verifies required tables and integrity. Do not use `drizzle-kit push` or execute migrations concurrently across multiple service instances. SQLite on a local Render disk is a single-instance architecture; it is not a shared multi-host database.

## Backup and restore

The service creates a consistent `VACUUM INTO` snapshot in a sibling `backups/` directory after initialization and every 24 hours, retains the newest seven snapshots, and validates each snapshot's integrity before considering it complete. Disk backups are not a substitute for off-host backups. Configure a protected off-host copy/retention process appropriate to the business recovery objectives and periodically test restore.

Manual operations:

```sh
npm run db:backup
npm run db:backup -- /absolute/path/to/backup.sqlite
# Stop the application before restore; keep SQLITE_DATABASE_PATH pointed at the target.
npm run db:restore -- /absolute/path/to/backup.sqlite
```

Restore validates the source tables and integrity, preserves an existing target as a timestamped pre-restore copy, writes a temporary restore file, replaces the target, and rechecks integrity. With `NODE_ENV=production`, the restore command also requires the normalized target to remain under `/var/data` and verifies that `/var/data` is an actual mount. Stop all application processes before restoring, then restart and verify `/api/ready` and key CRUD paths. Protect backup copies as sensitive business data; restrict filesystem permissions and never add SQLite files/backups to Git.

## Fresh setup and bootstrap

On a truly new database, set `ADMIN_BOOTSTRAP_PASSWORD` through a secure environment/secret manager for first startup. The application stores only a random-salt scrypt hash and flags the account to require password change. Remove the bootstrap variable after initialization/change. Never store that value in code, Git, logs or client bundles. Admin password changes validate the current password, enforce complexity and increment a credential generation, invalidating all pre-existing signed sessions; the successful browser receives a new session.

The user authorized a fresh SQLite deployment in this coding task, but no production service was changed. The local tests use isolated disposable databases. Before a live change, independently confirm the disk mount, take an off-host backup, run production tests against the candidate release, and apply it during a controlled deployment.
