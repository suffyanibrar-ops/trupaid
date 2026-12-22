# TruPaid architecture and UX overhaul — current status

**Audit date:** 2026-12-21 UTC  
**Branch:** `arena/3a5e4680-trupaid`  
**Phase 1 audit:** source inventory recorded in `reports/interaction-audit-2026-12-21.md`.  
**Phase 2 implementation and verified evidence:** `reports/sqlite-phase2-2026-12-21.md`.

## Status key

- **Not started** — no implementation/audit evidence yet.
- **In progress** — evidence gathered, more work required.
- **Implemented** — code exists; not fully verified.
- **Tested and verified** — a relevant test/runtime check passed.
- **Blocked** — requires external access, deployment capability, or unavailable tooling.

## Checklist

| Area | Status | Evidence / remaining work |
|---|---|---|
| Route, component and API inventory | In progress | 31 page routes, 30 shared components, APIs and page-family interactions cataloged in companion interaction audit. Visual browser verification unavailable (no Chromium in this environment). |
| Data source/migration decision | Tested and verified | User authorized discarding mock/demo data and initializing fresh SQLite; no PostgreSQL data export/import was needed or attempted. No production DB was read or altered. |
| SQLite runtime/schema | Tested and verified locally | Drizzle SQLite schema and versioned migration, `@libsql/client`, WAL, FKs, indexes, busy timeout, integrity checks, readiness and production configuration implemented. `pg` runtime/dev direct dependencies and old PostgreSQL migrations removed. Details in Phase 2 report. |
| Persistent local file and Render disk | Implemented; production persistence blocked/unverified | Local production app proved file continuity after restart. `render.yaml` requests one instance and a 1 GB disk at `/var/data`; actual Render disk provisioning/mount/restart has not been verified. Do not mark production persistence complete. |
| Backups/restore | Tested and verified locally | Startup/daily `VACUUM INTO` snapshots, seven-snapshot retention, manual CLI backup/restore, integrity checks and pre-restore copy. Off-host backup copy/DR drill remains operational work. |
| Lead and form workflows | Tested and verified locally | Public form persists to `leads`; admin GET/PATCH/DELETE are protected; duplicate retry and status history/cascade tested. Broader lead queue features (notes/follow-ups/export/spam UI) remain unimplemented. |
| CMS | Tested and verified locally | Article draft/publish/edit/delete via Drizzle/SQLite and local HTTP CMS integration; unsafe image inputs rejected. Browser preview/accessibility remains pending. |
| Analytics | Tested and verified locally | SQLite-backed page views/events, leads and admin summaries; direct persistence verified. Dashboard date-filter/report expansion remains outstanding. |
| Admin auth/password | Tested and verified locally | scrypt hash bootstrap from env, required initial change, current-password check, confirmation/strength, auth-version invalidation, logout revocation, login/CRUD checks. Bootstrap secret not provisioned into production. |
| Admin settings/audit | Implemented (partial) | Settings tab currently provides password change; SQLite settings and audit tables exist, with admin login/logout/password, article, lead-status/delete events. Website/security/storage settings UI and analytics export reports remain outstanding. |
| Security/reliability | In progress | Same-origin checks, rate limiting, server-side auth, secure session settings and DB constraints tested. Need ongoing threat review and actual production proxy/disk configuration verification. |
| Before & After / workflow comparison | In progress | Prior desktop layout repair exists; inspect/verify component across breakpoints, keyboard and reduced-motion before claiming complete. |
| Sitewide motion and interaction | In progress | Motion libraries and reduced-motion support already exist; interaction audit catalogs patterns but not every section has browser verification. Avoid pointless animation. |
| SEO, a11y, content | Tested and verified for automated checks | `npm run verify` passed: contrast 46/46; exit-intent 12/12; content 17/17; SEO 68 indexable, zero criticals/warnings; asset check passed. These do not replace visual/browser assistive-technology review. |
| Build/types/lint/DB/API tests | Tested and verified | Final typecheck, lint, production build and isolated SQLite/schema/env/security/session/API tests passed. Responsive/UI browser scripts are blocked by absent Chromium. |
| Live Render deployment | Blocked / intentionally untouched | No production service change was made. Actual disk and live database persistence are unverified; do not claim migration complete for production. |

## Render production gate

Before applying the blueprint to the existing live service: configure a real persistent mount at `/var/data`, keep one instance, set `SQLITE_DATABASE_PATH=/var/data/trupaid.sqlite`, set independent `ADMIN_SESSION_SECRET`; either verify/set `TRUSTED_PROXY_HOPS` or accept the shared anonymous bucket fallback; set the authorized bootstrap password privately for first startup and remove it after changing it, remove `DATABASE_URL`/`ADMIN_PASSCODE`, verify backups and perform a real restart/recovery check. The current repository work alone cannot satisfy these hosting-side checks.
