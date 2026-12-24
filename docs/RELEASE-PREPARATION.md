# TruPaid release preparation (no deployment authorized in this procedure)

**Repository:** `suffyanibrar-ops/trupaid`
**Working branch:** `arena/3a5e4680-trupaid`
**Latest fetched `origin/main`:** `bdb40ebab79809adc588141bb877034e4d02025a`
**Branch HEAD:** `f64b0129b7c4e691b65f254b70b821c2873b19fe`
**Worktree:** contains preserved, uncommitted changes; it is not a deployable commit.
**Status:** preparation only. Do not deploy until the operator evidence and release gates in this document are complete.

This procedure is intentionally read-only for production diagnostics, except the separately labeled backup and restore-test steps. The restore test writes only a new temporary file. Never point it at the live database. Do not paste secret values, raw production logs, patient/customer records, hashes, cookies, private keys or database contents into chat or tickets.

## 1. Git reconciliation and release inventory

### Confirmed Git facts

- `origin/main` was fetched from GitHub. Main contains the branch tip through PR #10; the seven first-parent commits between branch HEAD and main are merge commits #4 through #10. `git rev-list --left-right --count origin/main...HEAD` reported `7 0` before this fetch; now the branch tip remains an ancestor of current main and there are no committed branch-only commits. `git diff --name-only HEAD..origin/main` is empty: there is no committed source conflict between the branch tip and fetched main.
- The seven main merges represent: #4 production readiness/migrations and QA; #5 desktop revenue-cycle/workflow layout; #6 SQLite migration, Hostinger deployment/recovery and visuals; #7 accessibility fixes; #8 brand redesign/accessibility; #9 claims/accessibility/metadata and SEO baseline; #10 pre-activation SQLite backup in the deploy workflow.
- The actual implementation listed below is still in the worktree, not in a commit beyond the fetched main. Thus **`bdb40...` is not the complete intended release**. A final candidate SHA cannot be named until selected source/tests/docs are reviewed, committed, and CI passes.
- No tracked deletions are present (`git diff --name-status --diff-filter=MD origin/main` showed modifications only). `git diff --check` passed at preparation time.

### File-by-file proposed release inventory

Include these implementation/configuration, schema, tests and operator documentation paths in the candidate after review. They are a proposal, not staged files. The deployment archive includes built app assets, runtime dependencies, `package.json`, lockfile, Next config, `drizzle-sqlite/`, and readiness script; source and tests remain in the Git commit/CI history but are not all packaged as runtime files.

**Runtime and public-site changes**

- `.env.example` — names/descriptions for server-side configuration; no values/secrets.
- `package.json` — scripts and dependencies for the app/tests.
- `src/app/admin/admin-console.tsx` — admin interface for appointment, assistant/email and existing content/lead workflows.
- `src/app/api/admin/appointments/route.ts` — authenticated appointment administration.
- `src/app/api/admin/assistant/route.ts` — authenticated receptionist status/settings operations.
- `src/app/api/admin/email/route.ts` — authenticated email notification administration/retry.
- `src/app/api/admin/password/route.ts`, `src/app/api/admin/session/route.ts` — admin password/session security updates.
- `src/app/api/appointments/route.ts` — public availability and booking API.
- `src/app/api/assistant/route.ts` — server-side AI receptionist integration.
- `src/app/api/leads/route.ts` — enquiry validation/persistence updates.
- `src/app/api/webhooks/resend/route.ts` — signed Resend event processing.
- `src/app/appointments/layout.tsx`, `src/app/appointments/page.tsx` — booking experience.
- `src/app/receptionist/layout.tsx`, `src/app/receptionist/page.tsx` — receptionist interface.
- `src/app/contact/page.tsx` — contact details and enquiry experience.
- `src/app/layout.tsx` — site metadata/global integration.
- `src/app/locations/page.tsx`, `src/app/provider-resources/page.tsx`, `src/app/resources/page.tsx` — public content adjustments.
- `src/components/exit-intent.tsx`, `src/components/forms.tsx`, `src/components/whatsapp-float.tsx` — contact conversion, form validation and WhatsApp shortcut.
- `src/db/readiness.ts`, `src/db/schema.ts` — database tables and readiness policy.
- `src/lib/appointment-service.ts` — slot calculations, conflict handling and booking persistence.
- `src/lib/resend-queue.ts`, `src/lib/resend.ts` — server-side queued email and provider integration.
- `src/lib/business-facts.ts`, `src/lib/company.ts`, `src/lib/content.ts`, `src/lib/guides.ts` — verified company/content facts and editorial updates.
- `src/lib/request-validation.ts` — request validation/security.

**SQLite migrations and Drizzle metadata**

- `drizzle-sqlite/0001_appointments_availability.sql` — new appointment and availability tables/indexes.
- `drizzle-sqlite/0002_availability_exceptions.sql` — date-specific availability exceptions.
- `drizzle-sqlite/0003_resend_notification_events.sql` — queued notifications and provider event tracking.
- `drizzle-sqlite/0004_appointment_duration_required.sql` — rebuilds `appointment_types` to require explicit duration; copies existing table rows and preserves IDs before dropping/replacing the old table. It is not a simple additive DDL migration; preservation test and a verified backup are required.
- `drizzle-sqlite/meta/0001_snapshot.json`, `0002_snapshot.json`, `0003_snapshot.json`, `0004_snapshot.json`, `drizzle-sqlite/meta/_journal.json` — migration engine snapshots/journal.

**Tests and test-support code**

- `scripts/admin-https-guard-test.ts`, `scripts/admin-session-integration.ts` — HTTPS and admin session behavior.
- `scripts/appointment-migration-preservation-test.ts`, `scripts/appointments-integration.ts` — migration preservation, availability, DST/conflicts.
- `scripts/assistant-integration.ts`, `scripts/email-integration.ts`, `scripts/resend-test.ts` — mocked assistant/email/provider flows (not real-provider evidence).
- `scripts/db-readiness-test.ts`, `scripts/security-smoke-test.ts` — DB readiness and security checks.
- `scripts/lib/seo-registry.ts` — SEO regression test registry.

**Documentation**

- `docs/BUSINESS-FACTS.md`, `docs/CONTENT-GAP-MATRIX.md` — fact and editorial records.
- `docs/IMPLEMENTATION-AUDIT.md` — updated readiness/evidence report.
- `docs/INTEGRATIONS-APPOINTMENTS.md` — appointment/email integration runbook.
- `docs/STAGING-VERIFICATION.md` — isolated staging/provider/E2E runbook.
- `docs/RELEASE-PREPARATION.md` — this release and operator procedure.

**Not proposed for production release (preserve locally)**

- The 320 untracked files under `reports/browser/` total approximately 96.47 MiB: 137 `fresh-audit` artifacts, 136 `full-site` artifacts, 23 `popup-audit` captures and 24 root-level captures. By extension they comprise 183 PNGs, 136 JPGs and one JSON audit result. They are visual/audit evidence, not runtime assets. Keep them local; do not add them to the application release archive or commit unless a separate review requires selected evidence.
- Modified report/baseline outputs to preserve locally rather than deploy: `reports/browser/fresh-audit/audit-results.partial.json`, `reports/content-inventory.json`, `reports/content-inventory.md`, `reports/content-regression-report.md`, `reports/content-similarity-report.json`, `reports/content-uniqueness-report.md`, `reports/editorial-quality.json`, `reports/seo/content-inventory.json`, `reports/seo/local-seo-decision.md`, `reports/seo/seo-baseline.json`. They are generated audit/SEO artifacts; decide separately whether versioned baselines are intended after reviewing their diffs.
- No other untracked paths were found outside the listed implementation/docs/migration files and `reports/browser/` at inventory time. All must remain untouched until an explicit selection is made.

### Main commits and compatibility review

Reviewed first-parent main merges and their PR payload summaries:

| Merge | Merged work | Compatibility assessment against pending worktree |
|---|---|---|
| `e27454e` PR #4 | Production readiness, database/SEO/QA hardening, migration and end-to-end regression work | Shared SQLite/runtime baseline; pending changes extend the existing SQLite code. Must validate migration journal sequence and full CI against current main. |
| `79573f5` PR #5 | Desktop revenue-cycle/workflow comparison layout | UI-only changes; no direct schema overlap. |
| `c99a871` PR #6 | SQLite migration, Hostinger deployment, recovery and page visuals | Same DB/deployment subsystem. Pending migration work must preserve the main journal and keep rollback caveat explicit. |
| `3bb2b14` PR #7 | Audited public-route accessibility fixes | Pending contact/forms/layout edits overlap files with accessibility work; source-level diff review and fresh accessibility tests are required. |
| `d04b6f8` PR #8 | Brand redesign/accessibility improvements | Pending admin/layout/forms and public-content edits share UI files; no merge conflict in committed tree, but visual/a11y regression must be rerun. |
| `22756a1` PR #9 | Claim/accessibility/metadata updates and SEO baseline | Pending business facts/content/company/guides/SEO-registry changes overlap this content surface; re-run content, SEO and claims audit. |
| `bdb40eb` PR #10 | Backup SQLite before activation | Pending release uses this exact workflow behavior; verify it remains ordered backup-before-activation and account for migration not being rolled back. |

The lack of textual merge conflict is not a semantic compatibility or deployment approval. Working-tree changes are uncommitted, and test/build must be rerun on the exact selected tree after this inventory.

## 2. Read-only production diagnostics for the VPS operator

Run from a trusted operator terminal via the approved access channel. This section makes no changes. **Do not publish raw `nginx -T`, full systemd environment, unfiltered logs or database query output**: configs/logs can contain credentials, tokens, email addresses or user data. Keep the raw capture root-only on the VPS; send only manually reviewed/redacted excerpts. Do not use `systemctl show -p Environment`.

```bash
sudo -i
umask 077
OUT="/root/trupaid-diagnostics-$(date -u +%Y%m%dT%H%M%SZ)"
install -d -m 0700 "$OUT"
date -u +'%FT%TZ' > "$OUT/captured-at-utc.txt"
nginx -T > "$OUT/nginx-T.private.txt" 2>&1
nginx -V > "$OUT/nginx-version.txt" 2>&1
systemctl status --no-pager trupaid.service nginx > "$OUT/systemd-status.private.txt" 2>&1 || true
systemctl show trupaid.service -p LoadState -p ActiveState -p SubState -p User -p Group -p WorkingDirectory -p FragmentPath -p ExecStart -p ExecStartPost -p EnvironmentFiles -p ProtectSystem -p ProtectHome -p ReadWritePaths > "$OUT/systemd-properties.txt" 2>&1
journalctl -u trupaid.service -u nginx --since '24 hours ago' --no-pager -o short-iso > "$OUT/journal.private.txt" 2>&1
ss -lntp > "$OUT/listeners.private.txt" 2>&1
ufw status verbose > "$OUT/ufw.txt" 2>&1 || true
nft list ruleset > "$OUT/nft.private.txt" 2>&1 || true
iptables -S > "$OUT/iptables.private.txt" 2>&1 || true
```

Review the private Nginx configuration locally. Record, without secret-bearing directive arguments: listening addresses/ports; server names; certificate paths (not key contents); any CDN/load-balancer TLS termination; `proxy_pass`; exact `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`, `X-Forwarded-For` behavior; redirects; and whether the final ingress **overwrites** client-supplied forwarding headers. Confirm forwarded-proto is `https` for public HTTPS requests, and Host/Origin are same-origin for admin mutations. Do not infer it from this repo's HTTP-only sample.

List environment variable **names only** from the configured env-file, avoiding values and comments; do not `cat`/`source` the file or include secrets in output:

```bash
ENVFILE=/etc/trupaid/trupaid.env
stat -c 'envfile=%n type=%F owner=%U:%G mode=%a bytes=%s' "$ENVFILE"
awk -F= '/^[[:space:]]*[A-Za-z_][A-Za-z0-9_]*[[:space:]]*=/ {k=$1; gsub(/[[:space:]]/,"",k); print k"=<redacted>"}' "$ENVFILE" | sort -u
```

For database and paths, first capture metadata only (do not `cat`, copy to a workstation, or query business tables):

```bash
systemctl show trupaid.service -p EnvironmentFiles -p WorkingDirectory
readlink -f /opt/trupaid/current
stat -c 'path=%n type=%F owner=%U:%G mode=%a bytes=%s' /var/lib/trupaid /var/lib/trupaid/trupaid.sqlite /var/lib/trupaid/backups 2>&1
namei -l /var/lib/trupaid/trupaid.sqlite
find /var/lib/trupaid/backups -maxdepth 1 -type f -printf '%TY-%Tm-%TdT%TH:%TM:%TSZ %u:%g %m %s %f\n' | sort
findmnt -T /var/lib/trupaid/trupaid.sqlite
df -h /var/lib/trupaid /opt/trupaid
```

If app's production path differs, **stop** and report the actual path privately to the authorized deployment owner; do not change env/config to force it to the repo's expected path.

After the backup below, use the app's installed `@libsql/client` from the current release to inspect only the migration journal and integrity. Run from `/opt/trupaid/current`; this emits migration tag/timestamp metadata only, not app records. Do not run app startup/migration as a diagnostic.

```bash
cd /opt/trupaid/current
NODE_ENV=production node --input-type=module <<'NODE'
import { createClient } from '@libsql/client';
const db = createClient({ url: 'file:/var/lib/trupaid/trupaid.sqlite' });
try {
  for (const sql of ['PRAGMA integrity_check', 'PRAGMA foreign_key_check']) {
    const r = await db.execute(sql);
    console.log(sql, JSON.stringify(r.rows));
  }
  const r = await db.execute('SELECT id, hash, created_at FROM __drizzle_migrations ORDER BY created_at, id');
  console.log('applied migration rows (metadata only):', JSON.stringify(r.rows));
} finally { await db.close(); }
NODE
```

If `__drizzle_migrations` is absent or the migration metadata query fails, stop and report it; do not create/repair the table. Verify expected migration tags (`0000_sticky_psynapse` through `0004_appointment_duration_required`) against the deployed release's migration files. A clean integrity result does not prove the right database file is active or business data is complete.

For logs, inspect locally. Report only relevant timestamps, unit result codes, sanitized error class/message and request status. Redact authorization/cookie headers, email/phone/name, request bodies, tokens, API keys, session hashes and SQL bind values. Do not enable verbose request logging to obtain evidence.

## 3. Timestamped SQLite backup and isolated restore verification

Preconditions: operator confirms the actual DB path is `/var/lib/trupaid/trupaid.sqlite`; database and backup directory are regular expected paths; `/var/lib/trupaid/backups` has restricted access and enough space; `deploy` can read the DB and write backup files. This is a production data copy: use approved access, preserve restrictive permissions, and do not transfer it off-host. The supplied repository backup script uses SQLite `VACUUM INTO` (consistent standalone snapshot), refuses symlink/non-file conditions and overwrite, sets mode `0600`, and runs `PRAGMA integrity_check` before publishing its unique timestamped output.

Run using the **currently installed** release's script and dependencies; do not install packages or switch releases for this operation:

```bash
sudo -u deploy /usr/bin/env NODE_ENV=production /usr/bin/node /opt/trupaid/current/deploy/backup-sqlite.mjs
```

Capture the single output line naming the verified backup. Set the path manually in the private operator shell (do not accept a path copied from untrusted output):

```bash
BACKUP='/var/lib/trupaid/backups/trupaid-<UTC-timestamp>-<random>.sqlite'
stat -c 'backup=%n type=%F owner=%U:%G mode=%a bytes=%s' "$BACKUP"
test -f "$BACKUP" && test ! -L "$BACKUP" && test -s "$BACKUP"
```

The script's successful output means its `integrity_check` returned `ok`. For an independent read/restore test using the installed LibSQL client, create a **new** mode-0600 file in a private temporary directory, restore by `VACUUM INTO` from the backup, verify integrity/FKs and schema, then delete only that test file after the operator records evidence. This never writes to the production path:

```bash
sudo -u deploy bash -s -- "$BACKUP" <<'SH'
set -euo pipefail
umask 077
backup=$1
restore_dir=$(mktemp -d /var/lib/trupaid/backups/restore-test.XXXXXX)
chmod 700 "$restore_dir"
restore="$restore_dir/restore-test.sqlite"
BACKUP="$backup" RESTORE="$restore" /usr/bin/node --input-type=module <<'NODE'
import { createClient } from '@libsql/client';
const src = createClient({ url: `file:${process.env.BACKUP}` });
try {
  await src.execute({ sql: 'VACUUM INTO ?', args: [process.env.RESTORE] });
} finally { await src.close(); }
const test = createClient({ url: `file:${process.env.RESTORE}` });
try {
  const integrity = await test.execute('PRAGMA integrity_check');
  if (String(integrity.rows[0]?.integrity_check) !== 'ok') throw new Error('restore integrity check failed');
  const fk = await test.execute('PRAGMA foreign_key_check');
  if (fk.rows.length) throw new Error('restore foreign-key check failed');
  const tables = await test.execute("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  if (Number(tables.rows[0]?.n) < 1) throw new Error('restored schema is empty');
  console.log('isolated restore test passed; schema table count:', Number(tables.rows[0].n));
} finally { await test.close(); }
NODE
stat -c 'restore-test=%n owner=%U:%G mode=%a bytes=%s' "$restore"
echo "Temporary restore test retained for operator review: $restore"
echo "Private restore-test directory: $restore_dir"
SH
```

Retain the isolated restore file until authorized review completes. Delete only that explicit `restore-test.sqlite` and its now-empty uniquely named `restore-test.*` directory after approval. Never use `cp`, `mv`, `.restore`, or `VACUUM INTO` with `/var/lib/trupaid/trupaid.sqlite` as a destination. The original DB is not replaced by these steps. Record backup path, UTC timestamp, owner/mode/size, integrity result and isolated restore result—no DB contents. If any check fails, stop; do not activate a release.

## 4. Workflow, secrets and migration/rollback behavior

Confirmed from `.github/workflows/deploy-hostinger.yml` and `deploy/` files:

- Deployment workflow starts only after `Quality and regression checks` completes successfully for a `main` push. It checks out the triggering main SHA, runs `npm ci`, `npm run verify`, builds, prunes development dependencies and packages the release labeled with the 40-character source SHA.
- GitHub Actions needs repository/environment secrets named `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, and pinned `VPS_KNOWN_HOSTS`. The workflow binds deployment to GitHub Environment `production`. Required reviewer protection must be configured and operator approval honored; neither secret presence nor environment review configuration was queried/verified here.
- Expected VPS paths: `/opt/trupaid/current` symlink to `/opt/trupaid/releases/<40-char-sha>`; `/var/lib/trupaid/trupaid.sqlite`; `/var/lib/trupaid/backups`; `/etc/trupaid/trupaid.env`; service `trupaid.service` as `deploy`, local listener `127.0.0.1:3000`; Nginx public 80/443. Actual host state unverified.
- Workflow uploads a unique protected temporary directory, then runs the SQLite backup script from current release **before** `deploy-release.sh` activation. Release helper verifies required DB/env/backup paths and privileges, stages archive under the release directory, journals old/new release, switches `current`, restarts the service, waits for `/api/ready`, enables service, then clears journal. Failure attempts switch back to previous application release and restarts/readiness-checks that code. Recovery failure retains journal and blocks a later activation. Workflow then removes upload directory.
- App startup runs Drizzle SQLite migrations and integrity/FK checks. Migrations are applied to the live persistent DB at application initialization; the workflow does not separately apply or preview them. The new migration list includes three additive table/index migrations and `0004`, which table-rebuilds `appointment_types` while copying rows. Preservation tests passed on isolated test data, but production's starting schema/data were not inspected.
- If migrations succeed and the new release subsequently fails readiness, helper restores the prior application symlink only. **It does not reverse the SQLite migrations or restore the database backup.** Old app/new schema compatibility is not established for every rollback. Never restore the backup automatically as a rollback; that could discard intervening production writes. An operator must stop and assess forward repair versus an explicitly approved, separately planned recovery using the verified backup.

## 5. Readiness gates and outstanding work

Before a release candidate is declared ready:

1. Review and explicitly select the proposed file inventory; keep all 320 untracked browser artifacts and generated reports uncommitted unless separately approved. Preserve all artifacts.
2. Reconcile the worktree changes with current main (the current main already contains the seven listed merges; no cherry-pick/merge is required for those commits). Resolve any actual semantic/test problems without discarding changes.
3. Run on the exact candidate tree: build, typecheck, lint, `npm run verify`, database readiness/migration-preservation tests, admin HTTPS/session, security, leads, appointments, assistant, email/webhook integrations and deployment backup/release simulation tests. Review full outputs; mocked integrations are not live-provider verification.
4. Complete a human review of all public routes and browser keyboard/focus/reflow/responsive behavior using a supported browser. Current browser screenshots do not prove current staging/live behavior.
5. Obtain sanitized VPS diagnostics and verified isolated backup/restore evidence above; resolve actual TLS/proxy/admin failure and staging network failure using evidence, not a guessed workaround.
6. Confirm production environment settings and provider settings via authorized operators; real DeepSeek/Resend smoke tests require approved secrets and verified sender, use synthetic data only.
7. Only after release approval: commit the selected files on the fixed branch, push, pass required CI, merge through repository process, obtain required GitHub `production` Environment approval, and verify the workflow SHA equals the reviewed merge SHA. This is a later step, not authorized by this preparation document.

**Current blockers:** no clean worktree/release commit; no operator-supplied VPS diagnostics; no production backup/restore evidence; actual Nginx/TLS/proxy and systemd/env/DB state unverified; no staging browser access; live provider tests and full manual accessibility/editorial review remain outstanding. Therefore the candidate is **not deployment-ready**.

## Follow-up candidate review and verification (no deploy)

A current release manifest with exact proposed source/migration/test/docs paths and exact excluded generated report paths is in `docs/RELEASE-MANIFEST.md`. `HEAD`/`origin/main` and no-deletion findings were rechecked; committed diff remains empty. Only manifest-listed files were explicitly staged; generated reports and browser artifacts remain unstaged. No production backup/representative copy has been supplied, so the requested migration test against production data remains pending operator authorization and a verified backup.

Migration `0004` review found that Drizzle's SQLite migrator uses libsql `client.migrate`, which disables foreign keys around its transactional migration batch and restores them after. The prior preservation test issued each statement separately, so it did not reproduce that engine behavior. The test was strengthened to submit migration statements using `client.migrate` and now asserts all seeded table values/IDs (including inactive rows and timestamps), child appointment references, foreign-key enforcement restoration, `integrity_check`, required duration and absence of a duration default. The revised synthetic test, typecheck and lint pass. This is still a synthetic fixture, not a production-copy migration rehearsal.

Verification on the proposed implementation tree:

- `npm run verify` — passed (typecheck, lint, contrast audit 51 pairings, exit-intent 12 tests, production env 21 tests, content regression 17 tests, SEO audit and asset audit).
- `npm run build` — passed; Next.js built static/dynamic routes including appointments/receptionist, admin appointment/assistant/email, booking/assistant and Resend webhook endpoints.
- DB readiness, SQLite integration, revised appointment migration preservation, deploy backup simulation and deploy release simulation — passed.
- Admin session unit 7/7, isolated server-backed admin session integration (trusted HTTPS proxy indication; plain-HTTP production guard skipped), CMS integration in a separate disposable local app/DB, HTTPS guard, security smoke 16/16, leads integration, appointments integration, mocked assistant integration, mocked email integration, production env 21/21, SEO regression 12/12 — passed. The initial CMS invocation without credentials failed before any request; a later isolated run passed.
- The deploy helper simulation emits expected error/recovery diagnostics for deliberate failure scenarios while exiting successfully. These are not production tests.

`npm run verify` runs report-producing content/SEO audits. It refreshed generated files under `reports/` during verification (no report artifact was deleted by intent). The exact currently modified report paths are enumerated in `docs/RELEASE-MANIFEST.md` and remain excluded from the proposed app/docs commit. All 320 pre-existing untracked browser artifacts remain present; verification did not run a browser screenshot suite.

Remaining unverified: actual production environment/schema and backup; migration against the authorized production copy; proxy/TLS/admin cause; staging browser E2E; full human accessibility/editorial/conversion review; real DeepSeek/Resend calls and provider delivery. No production diagnostics, DB writes, DNS or infra changes, staging/deploy, commit, push or merge occurred. A final deployment approval checklist can be prepared after sanitized diagnostics and verified backup/restore results are supplied.

## Final approval checklist template (awaiting operator evidence)

Do not check these gates as complete until evidence is reviewed against the exact candidate SHA:

- [ ] Operator supplies sanitized diagnostics for Nginx/TLS ingress and forwarding, `trupaid.service`, listeners/firewall, env-file variable names, DB owner/mode/path, migration state, integrity/FK checks, backup inventory and disk space.
- [ ] Operator creates the timestamped backup with the approved script; confirms mode/ownership and `integrity_check=ok`.
- [ ] Operator runs the isolated restore test from that backup; confirms restored schema/integrity/FKs, retains it for review and confirms live DB path was never used as a restore destination.
- [ ] Migration engineer reviews the reported applied migration IDs against the candidate journal. If migrations are pending, run the complete pending chain against an authorized representative copy of that backup, compare schema and relevant record/reference counts, and preserve the copy/logs without disclosing row contents.
- [ ] Specifically verify `0004` against the production-copy schema state: expected pre-migration table/index and FK graph, all `appointment_types` values/IDs, child appointment references, post-migration unique index, no duration default, FK enforcement/integrity. Stop on any unexpected prior schema or row anomaly.
- [ ] Resolve the observed live admin Unauthorized and staging HTTP/TLS failures from evidence; keep Secure cookies and origin protections enabled.
- [ ] Approve the exact manifest and staged diff; run secret scanning and inspect staged names/content. Exclude all reports/screenshots, backups, temporary files and credentials.
- [ ] CI passes for exact source SHA; authorized reviewers approve GitHub `production` environment; deployment run SHA and post-release health are independently confirmed. This checklist does not itself authorize deployment.
