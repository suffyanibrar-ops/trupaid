# Phase 2.5 — Render deployment readiness audit

**Date:** 2026-12-21 UTC  
**Branch:** `arena/3a5e4680-trupaid`  
**Live deployment:** not inspected or changed; no Render dashboard connector is available in this session.

## Repository configuration inspected

- `render.yaml` requests a Node web service named `trupaid`, one instance (`numInstances: 1`), a 1 GB persistent disk mounted at `/var/data`, and `SQLITE_DATABASE_PATH=/var/data/trupaid.sqlite`.
- Blueprint start command is `npm run start -- --hostname 0.0.0.0`, which invokes package script `next start`. The *actual live service's* build/start command, number of instances and plan cannot be confirmed from this checkout.
- Drizzle runtime is `@libsql/client` + SQLite. Direct `pg` dependency, pool, Postgres schema/migrations and PG-specific queries have been removed. `DATABASE_URL` and `ADMIN_PASSCODE` appear only in explicit legacy-variable rejection checks/documentation, not as runtime requirements.
- Build/prerender uses `file::memory:` and does not write a deployable DB. Production runtime requires `SQLITE_DATABASE_PATH` under `/var/data` and checks `/proc/self/mountinfo` for an actual `/var/data` mount *before* creating any DB directory/file. If no mount is found, it throws and refuses to start rather than creating SQLite on the ephemeral layer. This fail-closed behavior was verified in the sandbox; sandbox reported no mount and no file was created.
- Render plan eligibility and the actual live mount are **unknown**. `render.yaml` is a request, not proof of service-side provisioned storage.

## Secrets / environment

No production secret was generated, printed, stored in this repository or sent to a service. No Render dashboard access was available; no secret settings were changed. The repo config includes the SQLite path. Production environment should include independent `ADMIN_SESSION_SECRET`; the earlier user-provided bootstrap value must be entered privately as `ADMIN_BOOTSTRAP_PASSWORD` only when the persistent DB is confirmed empty. Keep it until first admin login, password change, new-password login, and old-password rejection have all been verified, then remove it. Keep `DATABASE_URL` and `ADMIN_PASSCODE` absent. `ROBOTS_NOINDEX` should be unset or `0`.

The user-provided password itself is intentionally omitted from this report and source.

## Trusted proxy / rate limiting

Could not inspect Render dashboard proxy configuration or validate the forwarded-header chain. No hop count is set in `render.yaml` and none is assumed. Runtime parses `X-Forwarded-For` only when an explicit `TRUSTED_PROXY_HOPS` value 1–5 is configured; the selected entry is validated with Node's `net.isIP` before use. With the variable unset, the app ignores forwarding headers and uses a persistent shared anonymous rate-limit bucket. This retains rate limiting and avoids spoofable client identity, with an availability trade-off: the bucket is shared by all clients for each endpoint/rule and can be exhausted collectively. This is the secure fallback until ingress behavior is verified. Do not set a hop count by guess.

## Live deployment verification

Not performed. The Render connector lookup returned unsupported; network access for this environment does not provide Render dashboard/API access. Therefore no actual deployment URL response, service plan, environment variables, deployed disk, admin login, live database health, backup, or restart-persistence proof is available. No live Render restart or test record was created. User data and secrets were not touched.

## Manual steps required before rollout

1. In the Render dashboard, verify the service is on a plan that permits the requested persistent disk. Confirm exactly one running instance and mount `/var/data` on the existing `trupaid` web service. Do not rely on the blueprint preview alone.
2. Set the service's actual build/start commands to the repository blueprint values; configure `SQLITE_DATABASE_PATH=/var/data/trupaid.sqlite` and an independent `ADMIN_SESSION_SECRET`. Remove `DATABASE_URL`/`ADMIN_PASSCODE`. Set the bootstrap secret only after confirming the mounted target is a new/empty SQLite file; do not replace an existing file blindly.
3. Leave `TRUSTED_PROXY_HOPS` unset unless Render support/dashboard/config plus sanitized observations establish the ingress hop count. The shared anonymous limiter works as the no-trust fallback.
4. Deploy only after reviewing Render's plan/disk/service diff. Check `/api/ready`, public routes, bootstrap login/change, protected APIs, lead create/update, CMS, analytics and `npm run db:backup` against the actual service.
5. Create a unique non-sensitive persistence test record and record its ID. Restart the actual service, then verify `/var/data/trupaid.sqlite` is still on the mount, readiness/integrity pass and the record with the same ID remains. Test backup/restore during a controlled window.
6. Only after new-password login succeeds, the old bootstrap credential is rejected and pre-change sessions are invalidated should the bootstrap secret be removed. Confirm one instance remains and keep off-host backups.

Until these dashboard operations are completed, production deployment status and persistence are unverified and the migration must not be described as live-successful.
