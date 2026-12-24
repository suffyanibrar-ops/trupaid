# TruPaid proposed release manifest

**State:** exact intended Git change set for the candidate PR/commit; selected paths were staged explicitly for final review. This manifest is not deployment approval.

- Branch: `arena/3a5e4680-trupaid`
- `HEAD`: `f64b0129b7c4e691b65f254b70b821c2873b19fe`
- Fetched `origin/main`: `bdb40ebab79809adc588141bb877034e4d02025a`
- HEAD is an ancestor of `origin/main`; committed diff is empty. Proposed changes below are worktree changes only.
- No tracked deletions.

## Intended Git changes

All of the following paths are the proposed source, migration, test or documentation changes. Their current status (modified vs untracked) is reflected by the worktree; **do not `git add -A`**. Select only these paths for a future reviewed commit. The four release-preparation/audit documents are operational documentation, not deploy-time application configuration.

### App/runtime and configuration

- `.env.example` — blank server-side variable names/defaults, with no production secrets.
- `package.json` — adds integration and migration test scripts.
- `src/app/admin/admin-console.tsx` — admin appointment/email/receptionist management UI.
- `src/app/api/admin/appointments/route.ts` — protected appointment administration endpoint.
- `src/app/api/admin/assistant/route.ts` — protected assistant status/config endpoint.
- `src/app/api/admin/email/route.ts` — protected email queue/status/retry endpoint.
- `src/app/api/admin/password/route.ts` — secure password workflow changes.
- `src/app/api/admin/session/route.ts` — secure session/cookie workflow changes.
- `src/app/api/appointments/route.ts` — public appointment availability and booking endpoint.
- `src/app/api/assistant/route.ts` — server-only AI receptionist/booking endpoint.
- `src/app/api/leads/route.ts` — enquiry validation and persistence hardening.
- `src/app/api/webhooks/resend/route.ts` — signed Resend event endpoint.
- `src/app/appointments/layout.tsx`, `src/app/appointments/page.tsx` — appointment booking page.
- `src/app/receptionist/layout.tsx`, `src/app/receptionist/page.tsx` — receptionist client experience.
- `src/app/contact/page.tsx` — contact details and enquiry page.
- `src/app/layout.tsx` — global metadata/layout link updates.
- `src/app/locations/page.tsx`, `src/app/provider-resources/page.tsx`, `src/app/resources/page.tsx` — public-site content/navigation updates.
- `src/components/exit-intent.tsx`, `src/components/forms.tsx`, `src/components/whatsapp-float.tsx` — form/conversion, WhatsApp and validation UI.
- `src/db/readiness.ts`, `src/db/schema.ts` — SQLite schema and readiness additions.
- `src/lib/appointment-service.ts` — appointment windows, timezone, exceptions and conflict-safe persistence.
- `src/lib/resend-queue.ts`, `src/lib/resend.ts` — server-side Resend integration and durable notification queue.
- `src/lib/business-facts.ts`, `src/lib/company.ts`, `src/lib/content.ts`, `src/lib/guides.ts` — contact/company/editorial facts and content changes.
- `src/lib/request-validation.ts` — HTTPS and input/request validation helpers.

### Migration set

- `drizzle-sqlite/0001_appointments_availability.sql`
- `drizzle-sqlite/0002_availability_exceptions.sql`
- `drizzle-sqlite/0003_resend_notification_events.sql`
- `drizzle-sqlite/0004_appointment_duration_required.sql`
- `drizzle-sqlite/meta/0001_snapshot.json`
- `drizzle-sqlite/meta/0002_snapshot.json`
- `drizzle-sqlite/meta/0003_snapshot.json`
- `drizzle-sqlite/meta/0004_snapshot.json`
- `drizzle-sqlite/meta/_journal.json`

`0004` reconstructs `appointment_types`, copies its row values/IDs, swaps the table and recreates its unique index while removing the duration default. This is a table rebuild, not purely additive DDL. Test coverage now drives the SQL through `@libsql/client`'s migration transaction method and checks retained row values/IDs, inactive records, child appointment FK, FK re-enablement, integrity, required duration and removed default. This proves a synthetic fixture only. It is **not** a test against an authorized production backup.

### Tests and support

- `scripts/admin-https-guard-test.ts`
- `scripts/admin-session-integration.ts`
- `scripts/cms-integration.ts` — exercise same-origin authenticated CMS requests through a verified HTTPS proxy indication in the production smoke test.
- `scripts/appointment-migration-preservation-test.ts`
- `scripts/appointments-integration.ts`
- `scripts/assistant-integration.ts`
- `scripts/email-integration.ts`
- `scripts/resend-test.ts`
- `scripts/db-readiness-test.ts`
- `scripts/security-smoke-test.ts`
- `scripts/lib/seo-registry.ts`

### Documentation

- `docs/BUSINESS-FACTS.md`
- `docs/CONTENT-GAP-MATRIX.md`
- `docs/IMPLEMENTATION-AUDIT.md`
- `docs/INTEGRATIONS-APPOINTMENTS.md`
- `docs/RELEASE-PREPARATION.md`
- `docs/RELEASE-MANIFEST.md` (this file)
- `docs/STAGING-VERIFICATION.md`

## Exact paths excluded from the proposed code/document commit

### Modified generated report/baseline files

Preserve, but do not include in this release change set:

- `reports/browser/fresh-audit/audit-results.partial.json`
- `reports/content-inventory.json`
- `reports/content-inventory.md`
- `reports/content-regression-report.md`
- `reports/content-similarity-report.json`
- `reports/content-uniqueness-report.md`
- `reports/editorial-quality.json`
- `reports/seo/content-inventory.json`
- `reports/seo/content-uniqueness-report.md`
- `reports/seo/internal-link-report.md`
- `reports/seo/local-seo-decision.md`
- `reports/seo/redirect-inventory.csv`
- `reports/seo/schema-validation-report.md`
- `reports/seo/search-intent-map.md`
- `reports/seo/seo-baseline.json`
- `reports/seo/seo-regression-report.md`
- `reports/seo/technical-seo-report.md`

### Untracked browser audit artifacts

Preserve all untracked files without staging them: every path under `reports/browser/` (320 files, 96.47 MiB at inventory time):

- `reports/browser/fresh-audit/` — 137 artifacts (including desktop/mobile captures and one JSON audit result).
- `reports/browser/full-site/` — 136 artifacts.
- `reports/browser/popup-audit/` — 23 artifacts.
- `reports/browser/` root — 24 artifacts.

They are audit captures, not `public/` runtime assets. Do not delete or rewrite them. Further generated report files may be refreshed by verification; keep them out of release staging unless explicitly reviewed as a separate baseline update.

### Temporary files, secrets and credentials

- No credential file, private key, API key, session token, production database or backup is included in this proposed file set.
- Do not stage `.env`, `.env.local`, deployment secret material, diagnostics, test DBs, temporary restore DBs, browser traces, `node_modules/`, `.next/`, `dist/`, `coverage/`, or files under `/tmp`.
- `.env.example` contains only blank values/example non-secret defaults. Verify with `git diff --cached --check` and a secret scanner/explicit staged diff review before committing. The staged manifest is reviewed path-by-path; generated report paths remain unstaged.
- Browser-generated output, including untracked screenshot captures, remains excluded.

## Intended future staged change summary

When (and only when) an authorized future release review selects the files above, expected change classes are:

1. Public contact/WhatsApp and content updates.
2. Admin security and admin dashboard improvements.
3. Appointment booking/availability/exception/admin features.
4. Optional server-side DeepSeek receptionist and Resend notification/webhook integrations.
5. SQLite appointment/email schema migrations and metadata.
6. Integration/security/migration test coverage.
7. Operational documentation.

Do not stage report files or generated browser artifacts. A final staged manifest and exact staged diff must be regenerated after an operator provides backup evidence, source/test review is complete, and the team approves the exact release selection. No commit/push/merge/deployment is part of this manifest.
