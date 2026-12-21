# Security operation notes

## Admin authentication

Production startup now requires a unique `ADMIN_PASSCODE` (at least 16 characters) and a separate `ADMIN_SESSION_SECRET` (at least 32 characters). Store both in the deployment secret manager; never put production values in `.env.example` or source control. The signed, HTTP-only, SameSite=Strict session cookie expires after eight hours. Logout records a token hash in PostgreSQL so the signed cookie is rejected even if copied before logout. Production authorization fails closed if the revocation table cannot be checked. Logout reports HTTP 503 and an explicit failure if the server-side revocation write is unavailable, while clearing the current browser cookie; copied tokens may remain valid until their eight-hour expiry in that failure case and must not be treated as revoked.

## Shared request limiting and proxy identity

Login and public write endpoints use an atomic PostgreSQL window keyed by a SHA-256 digest, shared across app instances. In production, if `DATABASE_URL` or the limiter table is unavailable, protected writes fail with 503 rather than silently falling back to process-local counters. `ensureSchema()` creates the supporting limiter and revocation tables; provision database access for this DDL or create the tables through the deployment migration process before enabling these routes.

Forwarded client IP headers are ignored by default in development. Production startup requires `TRUSTED_PROXY_HOPS` to be set from 1–5, and the deployment ingress must sanitize/overwrite `X-Forwarded-For` so the configured hop count matches the chain delivered to the app. This repository does not identify or verify the deployed hosting ingress/header chain; determine it from the actual hosting configuration and observed sanitized request headers before setting the value. Do not copy the CI value or guess `1`. If proxy trust is not configured, production fails startup rather than assigning every visitor to one shared anonymous bucket. Do not trust `x-real-ip` or arbitrary client-supplied forwarding values.

## Database transport

Hosted TLS is configured with certificate verification enabled. Database URLs with `sslmode` are normalized so the URL cannot override the explicit verified TLS settings. If the database uses a private CA, deploy that CA through the runtime’s trusted certificate store rather than disabling verification.

## Database rollout, backup, and recovery

Back up PostgreSQL before schema rollout using the provider's managed backup/PITR controls or `pg_dump --format=custom "$DATABASE_URL" > trupaid-predeploy.dump` from a restricted operator environment. Verify restore procedures against a non-production database before relying on a backup. Apply reviewed additive migrations with the app offline or during a controlled deployment window; the runtime bootstrap contains idempotent additive article-date and lead-demo-marker migrations and does not drop tables or patient records. Demo seeding is a separate local-only script and refuses production, remote databases, and runs without the explicit `ALLOW_DEMO_SEED=YES_I_UNDERSTAND` authorization.

## Operational follow-up

- Monitor rate-limit storage errors and table growth; expired buckets/revocation records should be pruned under an approved maintenance policy.
- Keep database access restricted to the application role, with only the DDL permissions needed for first-run bootstrap (or provision schema separately).
- No PHI should be entered into public forms. The form message field now explicitly warns users not to submit patient identifiers or health details.
- Email delivery is intentionally not implemented in this repository task.
