# Database operations

## Required production setup

Production uses PostgreSQL for lead capture, admin sessions/revocation, the shared rate limiter, CMS articles and first-party analytics. Set `DATABASE_URL` in the host's secret/environment manager; production startup refuses to run without a syntactically valid PostgreSQL URL. Use a managed connection pooler when required by the provider and require verified TLS. Do not place credentials in shell history, logs, source control or support tickets.

## Apply schema changes

Deploy schema changes before deploying application code that requires them:

```sh
npm ci
npm run db:migrate
npm run db:check
npm run build
```

`drizzle/` contains the versioned SQL migration history. The initial migration is designed to be safe for databases previously provisioned by the retired request-time bootstrap: creates are guarded, compatibility columns are additive, and existing patient-statement data is not dropped. Do not use `drizzle-kit push` in production; review and commit generated migrations (`npm run db:generate`) instead. Never run migrations concurrently from every application instance.

The runtime readiness probe does not create tables, alter schema, or seed records. A missing migration is an operational error, not a successful request-time repair. `npm run db:check` verifies connectivity and the required application tables without printing connection information.

## Backups and recovery

Enable the managed provider's automated encrypted backups and point-in-time recovery (PITR), set a retention period that meets the business's documented recovery objectives, and restrict restore permissions to operators. This repository does not have provider credentials and cannot configure or verify remote backups.

Before a risky migration, take a provider snapshot or `pg_dump --format=custom` backup using a protected `PGSERVICE`/secret source (never put the password in command arguments). Verify restore procedures on a separate, access-controlled database at least quarterly. Example restore flow after configuring a secure libpq service entry:

```sh
PGSERVICE=trupaid-prod pg_dump --format=custom --file=trupaid-predeploy.dump trupaid-prod
PGSERVICE=trupaid-restore createdb trupaid_restore_check
PGSERVICE=trupaid-restore pg_restore --no-owner --dbname=trupaid_restore_check trupaid-predeploy.dump
```

For rollback, stop or roll back application traffic first, restore a pre-deployment snapshot/PITR point when a migration is not backward-compatible, and then redeploy the previous application version. Do not blindly reverse migrations that may have accepted real enquiries. The baseline migration here is additive/idempotent and retains legacy patient-statement rows; cleanup of any old patient-data table requires a separately reviewed retention decision and a verified backup.

## Readiness and failure behavior

`GET /api/health` reports process/application health and database reachability separately; an HTTP 200 with `database: false` is degraded, not production-ready. Run `npm run db:check` after migration and before traffic is enabled. Lead submissions return a clear failure unless a successful database insert is confirmed. Rate limiting and admin session revocation fail closed in production when PostgreSQL is unavailable.
