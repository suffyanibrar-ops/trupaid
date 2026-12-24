# Infrastructure and verification audit

**Branch:** `arena/3a5e4680-trupaid` (`pr_open`, based on `382b27dd46a1230635aacf6fe4a7ba060de71985`). No deployment, DNS change, commit, push, merge, production login, or production data change was performed.

## Production admin Unauthorized: investigation result

- The actual production first-login/password-change failure **has not been diagnosed**; no actual root cause or production fix is known. The isolated server-backed SQLite/app flow passes bootstrap login, mandatory password change, Secure cookie issuance when the request has a trusted HTTPS-proxy indication, access before/after rotation, logout/revocation, and subsequent login with the changed password. Token expiry is unit-tested. The route-level production HTTPS guard separately returns 426/no cookie for plain HTTP and proceeds to validation with `X-Forwarded-Proto: https`.
- The repository Nginx example `deploy/nginx-trupaid.conf` contains only a port-80 server block, sets `Host $host`, replaces `X-Forwarded-For` with `$remote_addr`, and overwrites `X-Forwarded-Proto` with `$scheme`. The deployment README describes public ports 80/443 and says TLS setup is operator-managed. If production TLS terminates upstream of this Nginx and the request reaches this block over HTTP, the app will deliberately see `X-Forwarded-Proto: http` and reject admin mutations with 426. If TLS terminates in Nginx, the actual 443 block is not in this repository. These are plausible configuration failure modes, **not a verified production root cause**.
- GitHub Actions metadata for run `51423269588` reports a successful deploy job on `main` at `bdb40ebab79809adc588141bb877034e4d02025a`. Fetching its detailed job log failed with EOF from the Actions log host. This metadata does not prove current VPS state, Nginx behavior, database state, or the feature branch's code is deployed.
- Required to determine the real cause: authorized read-only shell/diagnostic access to the VPS (or sanitized command output run by its operator), actual `nginx -T`, TLS terminator/ingress chain, `systemctl status/show` and journal entries for `trupaid.service`/Nginx, listening sockets/firewall rules, the env-file **variable names and redacted values**, database file owner/mode, migration journal, integrity/foreign-key check, and admin credential count/`must_change_password`/`auth_version` (never the password hash). Do not send private keys or passwords in chat.

## Staging IP investigation result

- GET `/` and `/api/health` to the requested staging IP `http://2.24.100.190/` each completed a TCP connection to port 80, then the peer/path closed without returning an HTTP status or headers (`curl: (52) Empty reply from server`, HTTP 000).
- HTTPS to the same IP completed TCP connect on port 443, then the TLS handshake terminated at ClientHello (`SSL_ERROR_SYSCALL`). No certificate or HTTP response was received.
- This evidence distinguishes the failure from a simple TCP timeout, but does **not** identify whether the closer is Nginx, a host firewall rule, an upstream network/proxy, systemd/application startup, or a sandbox network policy. The target IP is outside this sandbox's declared outbound-host allowlist; no further probing or port scanning was done. The staging website and service were not inspected. Need an approved network path to that IP or staging-operator diagnostics (`ss`, firewall, Nginx/service status and logs) to isolate the layer.

## Deployment/data safety review (repository only)

- `.github/workflows/deploy-hostinger.yml` runs deployment only after a successful quality workflow for a `main` push, under the `production` GitHub Environment, and packages a release. It takes a production SQLite backup before calling the activation helper. No workflow was triggered by this work.
- `deploy/deploy-release.sh` refuses to proceed if the production DB/backup paths or env file are missing, validates release IDs/build artifacts, takes a lock, journals the prior symlink, and restores the prior **application release** if restart/readiness fails. It does not roll back SQLite migrations or restore the database. `deploy/backup-sqlite.mjs` uses SQLite `VACUUM INTO`, mode 0600, integrity verification and a unique hard-link destination. Existing backups are not overwritten by the release helper. Operator restore remains manual.
- `deploy/trupaid.service` runs as `deploy`, uses `/etc/trupaid/trupaid.env`, `UMask=0077`, a localhost-only Next listener, and restricts writes to `/var/lib/trupaid` plus Next cache. The repository provisions env-file and data-directory modes in its documentation. Actual VPS owners/modes/environment were not inspected.
- `src/db/ensure.ts` applies numbered SQLite migrations at application startup, then verifies integrity/foreign keys and chmods the DB to 0600. Production path checks require `/var/lib/trupaid/trupaid.sqlite`. The current migrations are additive except `0004_appointment_duration_required.sql`, which rebuilds a newly introduced appointment-type table to remove a duration default; a dedicated test verifies existing rows and references survive. No destructive database reset/drop migration was added.
- `npm run deploy:release:test`, `npm run deploy:backup:test`, `npm run db:sqlite:test`, `npm run db:readiness:test`, `npm run appointment:migration:test`, and `npm run production:env:test` passed. Release-helper stderr includes expected simulated restart/archive/recovery failures exercised by its test cases; the script concluded `deployment helper tests passed`. These are repository/temporary-database tests, not a real VPS backup/restore drill.

## Secure staging verification preparation

- Added `docs/STAGING-VERIFICATION.md` with exact server-side environment names, secret handling, Resend/DeepSeek dashboard steps, and a browser E2E checklist. No credential values were invented or tested.
- Server env names: `DEEPSEEK_API_KEY`, optional `DEEPSEEK_MODEL`; `RESEND_API_KEY`, verified `RESEND_FROM_EMAIL`, `RESEND_WEBHOOK_SECRET`, optional `RESEND_NOTIFICATION_EMAIL`; plus isolated `SQLITE_DATABASE_PATH`, `ADMIN_SESSION_SECRET`, one-time `ADMIN_BOOTSTRAP_PASSWORD`, verified `TRUSTED_PROXY_HOPS`, and an explicitly configured IANA appointment timezone (admin setting or `APPOINTMENT_TIMEZONE`). Never add keys to a client bundle. DNS changes are not authorized/performed here; operator must use only Resend-dashboard-provided records after explicit review and must not alter Microsoft 365 records.
- DeepSeek/Resend provider calls, sender verification, signed events from Resend and successful external delivery remain unverified. Mocked provider integration tests are not real-provider evidence.

## Public-site manual review status

- The automated content audit reports zero thin pages, broken internal links or duplicate metadata; `npm run content:test` passed 17/17 with zero warnings. The SEO regression suite passed 12/12. Source-level contrast audit reports all 51 tested color pairings pass WCAG 2.2 AA.
- `/resources`, `/guides`, `/provider-resources` were manually compared by intent/content: resource hub, six detailed guides, and transition checklist/glossary respectively. Their content is distinct, so no redirect/consolidation was made.
- **Full human editorial, conversion and accessibility review of every public route remains incomplete.** The static editorial matrix is heuristic. No real-browser focus/reflow/speech/accessibility run was possible: Chromium/Chrome/Firefox are absent in the sandbox.

## Consolidated tests run

- `npm run build` — pass; appointment, admin appointment, receptionist, admin email and Resend webhook routes included.
- `npm run typecheck`, `npm run lint` — pass.
- `npm run db:readiness:test` — pass: 18 required tables, migrations once, integrity and FK checks clean.
- `npm run appointment:migration:test` — pass: data/reference preservation.
- `npm run appointments:integration` — pass: blackout/date-hours rules, spring/fall DST mapping, interval overlap, concurrent same-slot one-winner.
- `npm run assistant:integration` — pass with mock DeepSeek: missing-key/likely-PHI refusal, availability, selected-slot transactional booking, provider failure after persistence, consented lead capture.
- `npm run email:integration` — pass with mock Resend: persistent failed/accepted/delivered states, retry, idempotency, signed webhook, duplicate/tampered events.
- `npm run leads:integration` — pass.
- `npm run admin:session:test` — 7/7; `npm run admin:https-guard:test` — pass; isolated server-backed admin workflow — pass for the flow described above; `npm run security:smoke` — 16/16.
- `npm run production:env:test` — 21/21.
- `npm run deploy:release:test`, `npm run deploy:backup:test`, `npm run db:sqlite:test` — pass (repository simulations/temp DB only).
- `npm run contrast:audit` — 51/51 pairings; `npm run content:test` — 17/17; `npm run seo:regression:test` — 12/12; `git diff --check` — pass.

## Exact implementation/test files changed or added

- Configuration/docs: `.env.example`, `docs/BUSINESS-FACTS.md`, `docs/CONTENT-GAP-MATRIX.md`, `docs/IMPLEMENTATION-AUDIT.md`, `docs/INTEGRATIONS-APPOINTMENTS.md`, `docs/STAGING-VERIFICATION.md`.
- Schema/migrations: `src/db/schema.ts`, `src/db/readiness.ts`, `drizzle-sqlite/meta/_journal.json`, `drizzle-sqlite/0001_appointments_availability.sql`, `drizzle-sqlite/0002_availability_exceptions.sql`, `drizzle-sqlite/0003_resend_notification_events.sql`, `drizzle-sqlite/0004_appointment_duration_required.sql`, `drizzle-sqlite/meta/0001_snapshot.json`, `drizzle-sqlite/meta/0002_snapshot.json`, `drizzle-sqlite/meta/0003_snapshot.json`, `drizzle-sqlite/meta/0004_snapshot.json`.
- Application: `package.json`, `src/app/admin/admin-console.tsx`, `src/app/api/admin/appointments/route.ts`, `src/app/api/admin/assistant/route.ts`, `src/app/api/admin/email/route.ts`, `src/app/api/appointments/route.ts`, `src/app/api/assistant/route.ts`, `src/app/api/webhooks/resend/route.ts`, `src/app/api/leads/route.ts`, `src/app/appointments/page.tsx`, `src/app/appointments/layout.tsx`, `src/app/receptionist/page.tsx`, `src/app/receptionist/layout.tsx`, `src/app/resources/page.tsx`, `src/app/api/admin/password/route.ts`, `src/app/api/admin/session/route.ts`, `src/app/contact/page.tsx`, `src/app/layout.tsx`, `src/app/locations/page.tsx`, `src/app/provider-resources/page.tsx`, `src/components/whatsapp-float.tsx`, `src/components/exit-intent.tsx`, `src/components/forms.tsx`, `src/lib/appointment-service.ts`, `src/lib/resend.ts`, `src/lib/resend-queue.ts`, `src/lib/request-validation.ts`, `src/lib/business-facts.ts`, `src/lib/company.ts`, `src/lib/content.ts`, `src/lib/guides.ts`.
- Tests/reports: `scripts/admin-https-guard-test.ts`, `scripts/admin-session-integration.ts`, `scripts/appointment-migration-preservation-test.ts`, `scripts/appointments-integration.ts`, `scripts/assistant-integration.ts`, `scripts/email-integration.ts`, `scripts/db-readiness-test.ts`, `scripts/security-smoke-test.ts`, `scripts/lib/seo-registry.ts`, `reports/browser/fresh-audit/audit-results.partial.json`, `reports/content-inventory.json`, `reports/content-inventory.md`, `reports/content-regression-report.md`, `reports/content-similarity-report.json`, `reports/content-uniqueness-report.md`, `reports/editorial-quality.json`, `reports/seo/content-inventory.json`, `reports/seo/local-seo-decision.md`, `reports/seo/seo-baseline.json`.

Pre-existing browser screenshots/audit artifacts under `reports/browser/` remain preserved; they are not evidence of the requested staging browser audit.

## Access needed / deployment-readiness assessment

**Deployment readiness: not approved / unverified.** Do not deploy based on these checks. To close infrastructure blockers, provide one of:

1. An approved read-only diagnostic SSH session to the VPS through the organization's secure access process (not a key/password pasted into chat), plus authorized access to staging; or
2. Sanitized operator-collected output for `sudo nginx -T`, `sudo systemctl status/show trupaid.service nginx`, `sudo journalctl -u trupaid.service -u nginx --since '<incident window>'`, `sudo ss -lntp`, firewall status, env-file variable names with values redacted, and `stat`/SQLite readiness/migration metadata without password hashes or user data.

Also needed: a network path from the browser/test runner to `2.24.100.190`, and a Chrome-equipped browser runner for E2E. Until then the actual Unauthorized root cause, HTTP 000 layer, current production DB/migration state, actual TLS/proxy headers, browser responsiveness/accessibility, and real provider delivery remain blockers.

## Release-preparation reconciliation (updated; no deployment)

**Fetched main:** `origin/main` at `bdb40ebab79809adc588141bb877034e4d02025a`. **Branch:** `arena/3a5e4680-trupaid` at `f64b0129b7c4e691b65f254b70b821c2873b19fe`. The branch tip is an ancestor of current main; `git diff --name-only HEAD..origin/main` is empty. Main's seven first-parent merge commits are PRs #4–#10: production readiness/migrations; desktop workflow comparison; SQLite/Hostinger deployment and recovery; public accessibility; brand redesign/accessibility; claims/metadata; and pre-activation SQLite backup. Their source changes are already on main; they do not need to be merged again. The new intended feature/application and migration changes are in the uncommitted worktree, so the latest main commit is not the complete intended feature release.

No tracked deletion was found. The worktree has modifications across application, config, migrations, tests, and generated audit reports, plus untracked feature/API/migration/test/documentation files and browser artifacts. `git diff --check` passed at preparation time. Nothing was staged, deleted, reset, committed, pushed, merged, deployed, or overwritten.

A proposed file-by-file release inventory and purpose, seven-merge review, path expectations, workflow semantics, read-only VPS diagnostic procedure, and safe timestamped backup/isolated restore procedure are now documented in `docs/RELEASE-PREPARATION.md`. Key classification: application/config/docs/schema/tests are proposed candidate files after review; generated reports and screenshots are excluded from runtime release. At inventory time there were 320 untracked files under `reports/browser/` (approximately 96.47 MiB: `fresh-audit` 137, `full-site` 136, `popup-audit` 23, root 24; 183 PNGs, 136 JPGs, one JSON audit result). They remain untouched. Modified report/SEO-baseline files are explicitly listed in the release-preparation document for separate decision, not assumed deployable.

### Readiness conclusions

- **Confirmed:** workflow gates deployment to successful quality checks on a `main` push, uses the `production` GitHub Environment, expects `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`, and runs a SQLite backup before release activation. The release helper recovers the application symlink/restarts the prior release on readiness failure. SQLite migrations run at app startup.
- **Important migration/rollback limit:** migrations are not reversed by application rollback. Migration `0004_appointment_duration_required.sql` rebuilds `appointment_types`, copying table rows; test coverage verifies preservation on isolated test data. If it applies and activation fails, prior app may be running against the migrated DB. The workflow does not automatically restore the backup, and automatic restore could lose newer writes.
- **Unverified:** actual production Nginx/TLS termination/proxy headers, systemd process/environment, filesystem ownership and permissions, active database location/schema/migration rows/integrity, existing backup health, GitHub secret presence and Environment reviewers. Repo configuration is not host evidence.
- **Operator action required:** follow the sanitized read-only diagnostic and isolated backup/restore instructions in `docs/RELEASE-PREPARATION.md`. Raw configs/logs and database contents must stay private; provide only redacted evidence. Never run a restore over the live database.
- **Remaining work:** select/review worktree paths; rerun complete checks on exact candidate; complete staging browser E2E and human accessibility/editorial review; verify provider settings/live tests only with authorized staging credentials. No real provider delivery is claimed.

**Status remains not deployment-ready.** No commit, push, merge, DNS change, production diagnostic connection, database write, backup, service restart or deployment was performed. Exact current production release SHA is not established by this workspace; candidate SHA awaits file selection, tests, commit, CI and approved merge.

## Candidate verification follow-up

The current exact proposed change inventory and excluded report artifacts are recorded in `docs/RELEASE-MANIFEST.md`. Reviewed source/migration/test/docs categories and compared against fetched main; no committed source delta or tracked deletion was found. Full build and `npm run verify` passed, as did DB readiness/SQLite, migration-preservation, deploy backup/release simulations, admin HTTPS/session/security, lead, appointment, mocked assistant/email, production environment, and SEO regression suites. See `docs/RELEASE-PREPARATION.md` for commands and results.

The `0004` preservation test has been strengthened to use `@libsql/client` migration transaction semantics; it checks IDs and all appointment-type values, inactive rows, child FK preservation, restored FK enforcement, integrity, required duration and absence of a duration default. It passes on a synthetic SQLite fixture. An authorized production backup is still unavailable, so no migration run against a representative production copy was possible and no production DB was touched.

`npm run verify` refreshes content/SEO report outputs. No generated artifacts were intentionally discarded; exact current report paths and the 320 untracked browser artifacts remain excluded from the proposed release per `docs/RELEASE-MANIFEST.md`. Only explicitly manifest-listed files are staged; generated reports and browser artifacts are excluded. There are no credentials or production data files in the proposed manifest; the staged tree is reviewed before commit.

**Readiness remains blocked:** production diagnostics and backup/restore evidence, migration rehearsal against approved backup, real staging E2E, provider tests and complete human review are still outstanding. No deployment, DNS/infrastructure/database operation, commit, push or merge was performed.

Additional verification detail: standalone Resend unit test passed 5/5; article image validation 10/10; specialty icon validation 4/4; database migration readiness passed again. After an initial CMS invocation stopped before any request because credentials were unset, I provisioned a separate disposable local app copy, SQLite DB and synthetic admin account; server-backed admin session integration and `npm run cms:integration` passed. The admin integration used the trusted-HTTPS-proxy indication and skipped the production-only plain-HTTP guard; the separate route-level HTTPS guard test passed. The first GitHub PR check run passed quality/responsive/exit-intent but exposed that the CMS smoke test sent HTTP Origin while claiming forwarded HTTPS. The smoke test now uses the matching HTTPS origin and proxy header; it passed locally against the disposable server. The first run's failure is not concealed; the corrective PR run is pending. Temporary app copies/databases were stopped and removed. No production or staging target was used. Browser E2E and live-provider tests remain outstanding.
