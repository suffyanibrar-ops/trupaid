# Security operation notes

## Admin authentication

Production startup now requires a unique `ADMIN_PASSCODE` (at least 16 characters) and a separate `ADMIN_SESSION_SECRET` (at least 32 characters). Store both in the deployment secret manager; never put production values in `.env.example` or source control. The signed, HTTP-only, SameSite=Strict session cookie expires after eight hours. Logout records a token hash in PostgreSQL so the signed cookie is rejected even if copied before logout. Production authorization fails closed if the revocation table cannot be checked.

## Shared request limiting and proxy identity

Login and public write endpoints use an atomic PostgreSQL window keyed by a SHA-256 digest, shared across app instances. In production, if `DATABASE_URL` or the limiter table is unavailable, protected writes fail with 503 rather than silently falling back to process-local counters. `ensureSchema()` creates the supporting limiter and revocation tables; provision database access for this DDL or create the tables through the deployment migration process before enabling these routes.

Forwarded client IP headers are ignored by default in development. Production startup requires `TRUSTED_PROXY_HOPS` to be set from 1–5, and the deployment ingress must sanitize/overwrite `X-Forwarded-For` so the configured hop count matches the chain delivered to the app. If proxy trust is not configured, production fails startup rather than assigning every visitor to one shared anonymous bucket. Do not trust `x-real-ip` or arbitrary client-supplied forwarding values.

## Database transport

Hosted TLS is configured with certificate verification enabled. Database URLs with `sslmode` are normalized so the URL cannot override the explicit verified TLS settings. If the database uses a private CA, deploy that CA through the runtime’s trusted certificate store rather than disabling verification.

## Operational follow-up

- Monitor rate-limit storage errors and table growth; expired buckets/revocation records should be pruned under an approved maintenance policy.
- Keep database access restricted to the application role, with only the DDL permissions needed for first-run bootstrap (or provision schema separately).
- No PHI should be entered into public forms. The form message field now explicitly warns users not to submit patient identifiers or health details.
- Email delivery is intentionally not implemented in this repository task.
