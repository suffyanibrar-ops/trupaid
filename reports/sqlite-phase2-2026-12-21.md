# Phase 2 — Fresh SQLite migration implementation report

**Date:** 2026-12-21 UTC  
**Branch:** `arena/3a5e4680-trupaid`  
**Deployment:** No live Render deployment was changed. The Render disk declaration is code/config only; actual service settings and persistence remain unverified.

## Reconciliation note

This report describes the implementation on the feature branch, not GitHub `main`. At reconciliation start, `origin/main` was `79573f506f34de9a80152517b7ae30d4b29c94fa` and still contained the PostgreSQL schema/migrations; PR #6 was open with the SQLite changes on `arena/3a5e4680-trupaid` at `138b0cf1299b7b8831ae01f711668ca268dc34b6`. Therefore the earlier phrase “the application runtime now uses SQLite” applied only to that feature branch and did not mean it was already on `main`. The feature branch includes prior merged work as ancestry; its SQLite conversion is the unmerged PR #6 change set. No production PostgreSQL data was read, migrated, or copied.

## Implementation summary

The application runtime now uses Drizzle ORM's SQLite dialect with the maintained `@libsql/client` Node driver and local file-backed database. `SQLITE_DATABASE_PATH` controls the location; local default is `./data/trupaid.sqlite`. Node server startup enables WAL, foreign keys and a 5-second busy timeout, applies the checked-in Drizzle migration journal once, runs `integrity_check` / `foreign_key_check`, provisions a scrypt hash for an empty database if `ADMIN_BOOTSTRAP_PASSWORD` is present, and schedules integrity-checked snapshots. No startup migration drops or clears rows. User authorized a clean fresh DB because old DB contents are mock/demo; no existing PostgreSQL production data was read or copied.

### PostgreSQL implementation removed

- Removed direct runtime dependency `pg` and development dependency `@types/pg`; removed the installed optional `pg` peer package as well. `npm ls pg --all` reports no installed pg package. Drizzle itself still declares PostgreSQL as an *optional peer* for its multi-dialect ORM; it is not installed here and no runtime import remains.
- Replaced `node-postgres` pool/configuration and `pg-core` table definitions with `@libsql/client`, `drizzle-orm/libsql`, and `drizzle-orm/sqlite-core`.
- Removed `drizzle/0000_production_baseline.sql` and its PostgreSQL journal/snapshot; added `drizzle-sqlite/` versioned SQLite migration and Drizzle journal.
- Removed PostgreSQL-specific advisory locks, `IS NOT DISTINCT FROM`, `ILIKE`, `::int`, `now() - interval`, `date_trunc`, `to_char`, `make_interval`, and PostgreSQL readiness queries. Lead deduplication, analytics ranges/grouping, rate-limit upsert/cleanup, session revocation checks, readiness and article publication timestamps now use SQLite-compatible Drizzle/SQL.
- Removed legacy PostgreSQL demo seed utilities and their stale seed-safety test.
- Removed required production `DATABASE_URL` and `ADMIN_PASSCODE` configuration. Production validation rejects either if still present.

### SQLite schema and data owners

| Data | Tables / usage |
|---|---|
| Lead/contact/form submissions | `leads`; public lead forms and protected list/status/delete operations; `lead_status_changes` tracks status history with `ON DELETE CASCADE`. |
| CMS | `articles`; admin CRUD and publish lifecycle; public readers see published articles and bundled content fallback. |
| Traffic/conversions | `page_views`, `events`; first-party analytics and admin summaries. |
| Admin security | `admin_credentials` (scrypt hash, mandatory-change flag, auth generation), `admin_session_revocations`, and `admin_audit_logs` (login/logout, password change, article operations, lead status/delete). |
| Abuse controls | `api_rate_limits`; persistent SQLite atomic window counter. |
| Newsletter and settings | `subscribers`, `admin_settings` schema. |

## Authentication and settings

- Bootstrap is supplied through `ADMIN_BOOTSTRAP_PASSWORD` only for an empty DB; value is never committed or sent to the browser. First successful login is flagged as requiring a password change; protected admin APIs reject that session until change.
- `/admin` includes the Settings tab and a working password-change form requiring current password, matching confirmation, and upper/lower/number/symbol with 12–128 characters.
- Passwords are random-salt scrypt hashes. Password change increments `auth_version`, invalidating old session generations; the changing browser receives a rotated cookie. Logout adds a revocation hash.
- The user-provided initial bootstrap password has **not** been installed into a deployment secret manager; set that value privately as `ADMIN_BOOTSTRAP_PASSWORD` before the first production startup, then remove it after initialization/change. Never add it to source control.

## Backup / restore

- `VACUUM INTO` snapshots land in `<database directory>/backups/`, are integrity checked, have restrictive file permissions and retain seven timestamped snapshots. The app makes one on process startup and every 24 hours while running.
- Manual commands: `npm run db:backup [-- /absolute/path/file.sqlite]`; restore with the application stopped using `SQLITE_DATABASE_PATH=/absolute/target.sqlite npm run db:restore -- /absolute/path/backup.sqlite`.
- Restore checks integrity/required tables, preserves an existing target in a pre-restore copy, replaces atomically and verifies the restored file. Disk snapshots remain on the same disk and are not off-host disaster recovery; a secure off-host copy and periodic restore drill remain operational work.

## Render configuration

`render.yaml` requests one web-service instance and a 1 GB persistent disk mounted at `/var/data`, with `SQLITE_DATABASE_PATH=/var/data/trupaid.sqlite`. Required production values: `SQLITE_DATABASE_PATH` (absolute mounted path), `ADMIN_SESSION_SECRET` (32+ independent random characters), optional `TRUSTED_PROXY_HOPS` (set 1–5 only after ingress verification; otherwise a shared anonymous limiter is used), and the one-time `ADMIN_BOOTSTRAP_PASSWORD`. `ROBOTS_NOINDEX` stays unset/0 in production. Remove `DATABASE_URL` and `ADMIN_PASSCODE` from Render.

This code change does not prove that the existing Render service has provisioned/applied the disk or that it persists after a Render restart. Apply the disk configuration, verify the mount on the actual service, and test a real service restart before calling production persistence complete. Do not scale this local SQLite service to multiple instances.

## Verification results

**Passed:**

- `npm run typecheck`
- `npm run lint`
- `npm run build` (final Next production build passed after the protected lead DELETE handler; no build warnings)
- `npm run verify` (includes contrast 46/46, exit-intent 12/12, production env 8/8, content regression 17/17, SEO audit 68 indexable / 0 critical / 0 warnings, asset checks)
- `npm run db:readiness:test`: 11 required tables, single Drizzle migration entry, foreign keys enabled and SQLite integrity `ok`
- `npm run db:sqlite:test`: isolated fresh DB; migration, bootstrap hash, lead/form create-update-delete and cascade, CMS draft/publish/edit/delete, analytics storage, password hash/session generation invalidation, backup verification, reopen/restart persistence and restore integrity
- `npm run production:env:test`: 8/8
- `npm run security:smoke`: 12/12
- `npm run admin:session:test`: 7/7
- `npm run leads:integration -- http://127.0.0.1:3057`: passed against local Next production server (persist once; duplicate resubmission returns same ID)
- `npm run admin:session:integration -- http://127.0.0.1:3057`: passed bootstrap login, forced change, API authorization before/after, prior-cookie invalidation and logout revocation
- `npm run cms:integration -- http://127.0.0.1:3057`: passed draft privacy, publish/unpublish/republish and unsafe image rejection
- Additional local HTTP CRUD check against the Next production server: public lead/form POST, protected GET + PATCH status update, then protected DELETE; verified the lead was absent afterward.
- Local actual Next server restart using same SQLite file: `/api/ready` remained ready and password login / protected lead API returned HTTP 200 after restart.
- Manual `db:backup` and `db:restore` CLI commands both completed on a disposable SQLite test DB.
- Specialty icons 4/4, article image validation 10/10, SEO regression 12/12.

**Blocked / pending:**

- The browser UI and responsive visual scripts could not run because the configured Chromium executable is absent from the sandbox. This is a browser-test environment limitation, not a passing visual test.
- One attempted leads integration command after its test server had been stopped returned `fetch failed`; the same integration passed earlier while the local production server was running.
- During this reconciliation, after a clean `npm ci`, the current feature-branch tree passed the full local quality suite and production build. Additional checks passed: `npx drizzle-kit check`; `npm audit --omit=dev` (0 vulnerabilities); and the actual `db:backup` / `db:restore` CLI commands against a disposable SQLite file, followed by `PRAGMA integrity_check = ok`. GitHub Actions quality checks passed for the branch revision under review; live-smoke browser checks were still running at the time of this note.
- Render disk provisioning, live database, remote backup/offsite copy and persistence after a Render deploy/restart are unverified. Live deployment was intentionally not modified.
