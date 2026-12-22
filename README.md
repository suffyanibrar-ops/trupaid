# TruPaid Billing — website and owner console

TruPaid's Next.js 16 / React 19 / TypeScript marketing site, lead intake, analytics, CMS and protected admin console. Data persistence uses **Drizzle ORM with SQLite via the maintained `@libsql/client` Node driver**. The application uses local file-backed SQLite; do not configure a remote libSQL URL for this deployment design.

## Quick start

```sh
npm ci
cp .env.example .env
# Set ADMIN_SESSION_SECRET; set ADMIN_BOOTSTRAP_PASSWORD only for the first empty DB setup.
npm run dev
```

By default the database is created at `./data/trupaid.sqlite`. The directory is created with restrictive permissions. Set `SQLITE_DATABASE_PATH` to change the location. On Render the blueprint mounts the disk at `/var/data` and configures `/var/data/trupaid.sqlite`. That path is durable only when the service actually has the declared mounted persistent disk; ordinary container storage is ephemeral.

On Node server startup, the app enables SQLite WAL, foreign keys and a 5-second busy timeout, applies the committed Drizzle migration journal once, performs integrity/foreign-key checks, and securely hashes the bootstrap password if the database has no admin credential. Production requires a path beneath `/var/data` and checks that `/var/data` is mounted before creating the DB; it fails closed rather than falling back to ephemeral storage. Builds use an isolated in-memory database and do not create production files. Existing rows are not dropped by startup migrations. Never run multiple Render instances against a single SQLite disk; the blueprint pins the service to one instance.

## Environment variables

| Variable | Requirement | Purpose |
|---|---|---|
| `SQLITE_DATABASE_PATH` | Required in production; absolute path on the persistent mount | SQLite database file. Local default is `./data/trupaid.sqlite`. |
| `ADMIN_BOOTSTRAP_PASSWORD` | Set only while initializing an empty database | One-time credential hashed with scrypt; remove from the deployment environment after initial bootstrap and password change. Never put its value in source control or browser code. |
| `ADMIN_SESSION_SECRET` | Required; independent random value of at least 32 characters | Signs HTTP-only, SameSite=Strict, eight-hour session cookies. |
| `TRUSTED_PROXY_HOPS` | Optional | Set to verified integer 1–5 only after confirming ingress sanitizes `X-Forwarded-For`; otherwise leave unset and the app uses one conservative shared rate-limit bucket without trusting forwarded headers. |
| `ROBOTS_NOINDEX` | Optional | `1` for staging only; leave unset or `0` in production. |
| `INDEXNOW_KEY`, `BASE_URL`, `URLS` | Optional | Only used by the manual IndexNow helper. |

`DATABASE_URL` and `ADMIN_PASSCODE` are obsolete and are rejected by production environment validation. Use Render's secret manager for bootstrap and session secrets. The bootstrap password is not shipped in this repository.

## Migrations, backups and restore

Versioned Drizzle SQLite migrations and their journal live in `drizzle-sqlite/`. Generate reviewed changes using `npm run db:generate`; `npm run db:migrate` runs the application's migration/readiness path. Do not use destructive schema pushes in production.

The process makes an integrity-checked online SQLite snapshot into a sibling `backups/` folder on startup and every 24 hours while running, retaining the newest seven timestamped snapshots. For a manual snapshot: `npm run db:backup` (optional absolute destination). For restore, **stop the web service first**, set `SQLITE_DATABASE_PATH` to the live file location, then run `npm run db:restore -- /absolute/path/to/backup.sqlite`; the script validates the source, preserves a pre-restore copy of an existing target, restores atomically and checks integrity. Restart the service afterward. Keep backups on the persistent disk and copy them periodically to protected off-host storage; local disk backups do not protect against disk loss. Verify backup schedules and restore drills operationally.

Render configuration in `render.yaml` requests one 1 GB persistent disk mounted at `/var/data`. Review and apply this configuration to the existing service; this repository change does not deploy it, provision a disk, or verify production persistence. A service with a SQLite database on ephemeral storage is not production-ready.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
npm run db:readiness:test
npm run db:sqlite:test
npm run production:env:test
npm run security:smoke
npm run admin:session:test
npm run leads:integration -- http://127.0.0.1:3000
npm run cms:integration -- http://127.0.0.1:3000
```

The SQLite integration test uses an isolated temporary database and verifies migration, lead/form CRUD and cascade, CMS publish/edit/delete, analytics storage, password hash and session-generation rotation, backup integrity, reopening after client shutdown, and restore integrity. HTTP integration checks require a locally started server, an isolated SQLite path, session secret, and bootstrap password. Do not point tests at production data.

## Render deployment notes

- Build: `npm ci && npm run build`
- Start: `npm run start -- --hostname 0.0.0.0`
- Health/readiness: `/api/ready`
- Persistent file: `/var/data/trupaid.sqlite` on the mounted disk. Single instance only.
- Configure `SQLITE_DATABASE_PATH`, `ADMIN_SESSION_SECRET`, and the one-time `ADMIN_BOOTSTRAP_PASSWORD`; remove the bootstrap secret once initialized and changed. Leave `TRUSTED_PROXY_HOPS` unset unless the ingress chain is verified (shared anonymous bucket fallback). Do not configure PostgreSQL variables.
- Do not modify the live service until local production tests pass and an operator has confirmed the persistent disk is mounted and backups are available.

## Website

The public site contains Home, About, Accessibility, Blog/editorial detail, Case Studies, Contact, FAQ, Guides, Privacy/HIPAA, How It Works, Integrations, Locations, Patient Helpdesk, Pricing, Provider Resources, Billing Review, Consultation, Resources, ROI Calculator, Security, Services/detail, Sitemap, Specialties/detail, Switching, Terms, Thank You and Why TruPaid routes. Public patient lookup/payment endpoints remain intentionally unavailable (HTTP 410); the site must not imply otherwise.
