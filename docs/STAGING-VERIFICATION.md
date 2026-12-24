# Secure staging verification runbook

This runbook is for an operator-approved, isolated staging deployment only. It does not deploy, edit DNS, run against production, or authorize PHI. Use a dedicated staging database and fresh non-production credentials. Do not copy production appointment/lead data into staging. Store provider secrets in the staging environment manager, not source control, browser variables, issue comments, shell history or logs.

## Before staging is reachable

1. Provision a staging instance and private persistent SQLite path with the same migration/runtime model as production, but a separate empty test DB. Verify the DB file is regular, the directory is private, and backups go to a separate staging backup directory. `npm run db:readiness:test` and the migration-preservation test are local test evidence only.
2. Configure the actual staging HTTPS terminator and reverse proxy. Confirm it preserves the public Host and emits a trusted `X-Forwarded-Proto: https` to Next.js; the repo example only contains an HTTP listener and is not a complete TLS configuration. Keep port 3000 private. Do not weaken `isSecureRequest`, same-origin checks or Secure cookies to test an IP URL.
3. Configure a staging-only env file using the names below. Keep `ADMIN_BOOTSTRAP_PASSWORD` one-time and remove it after first login/password change. Generate an independent `ADMIN_SESSION_SECRET` (at least 32 characters). Set `SQLITE_DATABASE_PATH` to the pre-provisioned persistent staging database. Set `TRUSTED_PROXY_HOPS` only after confirming forwarding headers are overwritten by the ingress chain.

## Server-side environment variables

Required for a staging app:

- `NODE_ENV=production` (or the staging platform's production runtime mode).
- `SQLITE_DATABASE_PATH=<absolute isolated staging SQLite path>`; it must meet the app's production storage policy on a production-mode instance. Do not point staging at production data.
- `ADMIN_SESSION_SECRET=<independent random 32+ character value>`.
- `ADMIN_BOOTSTRAP_PASSWORD=<one-time staging password>` only when bootstrapping an empty staging DB; remove after first mandatory password change.
- `TRUSTED_PROXY_HOPS=<verified integer 1–5>` only if the actual proxy chain has been measured and sanitizes forwarded headers.
- Appointment business timezone set in admin Settings as a valid IANA identifier; optional `APPOINTMENT_TIMEZONE` is a server-side fallback only. Set actual staging appointment durations and hours through admin; code intentionally has no default.

Optional integrations, server-side only:

- `DEEPSEEK_API_KEY` — staging-only DeepSeek key. Optional `DEEPSEEK_MODEL` selects the configured model; app default is `deepseek-chat`.
- `RESEND_API_KEY` — staging-only send-enabled Resend key.
- `RESEND_FROM_EMAIL` — sender address on a sender/domain Resend actually verifies. App presence checks are not evidence of provider verification.
- `RESEND_WEBHOOK_SECRET` — signing secret copied from the staging webhook configuration.
- `RESEND_NOTIFICATION_EMAIL` — optional authorized staging operations inbox for generic record-ID-only lead alerts.

No secret values belong in `.env.example`, commits, browser bundles, screenshots, logs or chat. Verify the browser JS/build does not contain either API key. Missing keys should leave the rest of the website usable.

## Provider dashboards (operator action required)

### DeepSeek

1. Create a key scoped for the approved staging project/account. Save it only in the staging secret manager as `DEEPSEEK_API_KEY`; set `DEEPSEEK_MODEL` only if the selected model differs from the app default.
2. Do not paste patient or health data into provider prompts/tests. Use synthetic service questions and clearly synthetic contact details.
3. Confirm the app status endpoint/admin shows only key presence, never the key value. Test one general service question, one availability lookup, one explicit slot-selection/booking test, one conflict, a provider error, and the consented follow-up path. The DB transaction result—not the model response—must govern booking status.
4. Remove/cancel all synthetic staging appointments and leads after recording the evidence. If DeepSeek is unavailable, verify the user sees the safe fallback and no secret or server error details.

### Resend

1. In the Resend staging account, create a send-only staging API key and configure a sender/domain that Resend verifies. Set `RESEND_FROM_EMAIL` to that exact approved sender. Never infer a sender address.
2. If domain verification requires DNS, the operator must review the Resend dashboard's exact records and separately authorize any change. This agent has not changed DNS; do not alter Microsoft 365 MX/SPF/DKIM/DMARC records. Do not claim verification until Resend itself reports it.
3. Create a staging webhook destination at the actual approved HTTPS staging origin plus `/api/webhooks/resend`. Subscribe only to the delivery events used by the integration (delivered, bounced, complained, delayed, failed) and store its signing secret as `RESEND_WEBHOOK_SECRET`.
4. From authenticated admin Settings, send exactly one test to an authorized staging mailbox. Record provider acceptance separately from signed webhook delivery. Confirm the event is persisted once, retries reuse the notification idempotency key, invalid signatures are rejected, and the admin shows status without provider response bodies/secrets.
5. Test a failed provider request and manual retry in the isolated staging DB. Confirm retries cap at five attempts and a saved lead/booking is not undone by a mail failure. Do not claim delivery without a matching signed provider event.

## Browser end-to-end checklist once staging is reachable

Use an approved staging HTTPS URL that maps to the staging server. Never use the public business domain as the test target. Use a real browser with DevTools; capture only redacted screenshots/logs.

- Desktop and mobile breakpoints, keyboard-only nav, focus visibility, contrast, reduced motion, zoom/reflow, alt text, form labels/errors and accessible assistant controls.
- Admin bootstrap login -> forced password update -> new-password login -> protected route -> logout -> revoked cookie rejection. Verify the browser stores `tp_admin` as Secure, HttpOnly, SameSite=Strict with path `/`; verify no cookie from plain HTTP and no cross-origin mutation.
- Submit one synthetic provider lead; inspect persistence, duplicate retry behavior and optional generic notification; do not submit patient data.
- Book one synthetic appointment from configured slots; attempt a simultaneous duplicate/conflict; check admin lifecycle/history; verify timezone and DST labels; cancel/clean up test data.
- Receptionist: general text, availability, selecting/confirming a slot, stale-slot conflict, follow-up consent on/off, likely-PHI refusal, missing key, provider timeout and email failure. Ensure no unsupported confirmation is displayed.
- Resend: provider accepted response, signed delivery event, duplicate event, invalid signature, failed-send retry, and missing-key state. Distinguish accepted from delivered.
- Check the responsive WhatsApp shortcut and clickable phone on public routes; verify forms/API errors are actionable and do not disclose stack traces or secrets.

The above provider/browser checks have **not** been run against staging: the current IP probe returned TCP connection followed by an empty HTTP response and an incomplete TLS handshake, and this workspace has no browser executable. No real provider credentials were supplied.
