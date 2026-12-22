# TruPaid Billing — website and owner console

TruPaid's Next.js 16 / React 19 / TypeScript marketing site, lead intake, analytics, CMS and protected admin console. Persistence is local SQLite through Drizzle and `@libsql/client`; the Hostinger deployment does not use PostgreSQL or a remote database.

## Local development

```sh
npm ci
cp .env.example .env
# Set ADMIN_SESSION_SECRET; bootstrap password is only for an empty local DB.
npm run dev
```

Locally, SQLite defaults to `./data/trupaid.sqlite` (gitignored); the development process may create that directory. Production is intentionally different: `SQLITE_DATABASE_PATH` must equal `/var/lib/trupaid/trupaid.sqlite`. The pre-provisioned `/var/lib/trupaid` directory must be owned by `deploy`, private and writable. Production refuses missing or invalid provisioned storage and never creates a substitute directory or ephemeral fallback database. Build/prerender uses isolated in-memory SQLite and must not touch production storage.

## Production storage and configuration

Ubuntu 24.04 / Hostinger KVM 2 target: Node.js 22, systemd service running as non-root `deploy`, Nginx reverse proxy, app bound to `127.0.0.1:3000` only. Data, secrets, and backups live outside versioned release directories. Deploy immutable releases and switch a `current` symlink; rollback switches the application release only, never restores or overwrites the database automatically. Keep one application instance for the SQLite file.

| Variable | Production requirement | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables fail-closed storage and environment validation. |
| `SQLITE_DATABASE_PATH` | Exactly `/var/lib/trupaid/trupaid.sqlite` | Durable SQLite file, outside releases. |
| `ADMIN_SESSION_SECRET` | Independent random value, 32+ characters | Signs admin session cookies; keep in root-readable deployment environment file. |
| `ADMIN_BOOTSTRAP_PASSWORD` | Required temporarily for first empty production DB initialization; startup fails closed without it | Hashed with scrypt. Remove after initial admin setup and password change. |
| `TRUSTED_PROXY_HOPS` | Optional; set only after verifying Nginx overwrites client forwarding headers | Otherwise the app uses the conservative shared rate-limit bucket. |
| `ROBOTS_NOINDEX` | Not `1` in production | Prevents accidental production noindex configuration. |
| `PORT` | `3000` | Local-only app port; firewall must not expose it publicly. |

`DATABASE_URL` and `ADMIN_PASSCODE` are obsolete and rejected. Never place secret values in Git or a workflow log. Configure secrets in the VPS-managed environment file, not in a release directory.

## SQLite operations

Startup enables WAL, foreign keys and a 5-second busy timeout, applies checked-in Drizzle migrations, then checks SQLite integrity and foreign-key integrity. Migrations are additive/managed via `drizzle-sqlite/`; review generated SQL and never use destructive schema pushes. Existing rows are not intentionally removed by startup migrations.

The app creates an integrity-checked online snapshot under `/var/lib/trupaid/backups` on startup and daily, retaining seven. This is not an off-host disaster-recovery strategy: configure encrypted off-host backup copies and retention independently, and perform restore drills. Do not point backups at a release directory. For manual backup use `npm run db:backup` as `deploy` with the production environment loaded. For restore, stop the service, preserve the live DB and WAL/SHM state, then run `npm run db:restore -- /absolute/path/to/backup.sqlite`; the tool rejects unsafe paths/symlinks and keeps a pre-restore copy. Restart and verify `/api/ready`, data counts and authorized CRUD. Never use restore as an application rollback mechanism.

## Verification

```sh
npm run typecheck
npm run lint
npm run build
npm run db:readiness:test
npm run db:sqlite:test
npm run production:env:test
npm run security:smoke
npm run admin:session:test
```

SQLite tests use isolated temporary databases; they are not evidence of production disk persistence. A real persistence/restart acceptance test must run on the provisioned VPS before claiming durability. HTTP integration checks require an isolated local server/database and must never target production.

## Deployment status

Hostinger deployment assets and a gated GitHub Actions deployment workflow are prepared separately. This repository work does not deploy, change DNS, provision the VPS, or verify production persistence. The deployment workflow must run only on approved changes after they reach `main`; required GitHub secret names need confirmation in repository settings. Review the approved workflow, service unit, Nginx configuration, firewall and backups before any operator-triggered production action.

## Website

The public site contains Home, About, Accessibility, Blog/editorial detail, Case Studies, Contact, FAQ, Guides, Privacy/HIPAA, How It Works, Integrations, Locations, Patient Helpdesk, Pricing, Provider Resources, Billing Review, Consultation, Resources, ROI Calculator, Security, Services/detail, Sitemap, Specialties/detail, Switching, Terms, Thank You and Why TruPaid routes. Public patient lookup/payment endpoints remain intentionally unavailable (HTTP 410); the site must not imply otherwise.
