# Integrations and appointment setup

## Resend email

Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` as server environment variables only. Verify the sender/domain in Resend first; do not infer or reuse an unverified sender. The admin Settings panel exposes presence-only configuration status and an explicitly initiated test send. Test sends are rate-limited and audited. Missing credentials leave the rest of the site working.

The email adapter sends provider idempotency keys and persists a minimal notification record (recipient, fixed safe template, attempt count and status) without storing provider response bodies or API credentials. Set `RESEND_NOTIFICATION_EMAIL` to an authorized operations inbox to enable a generic lead alert containing only the record ID; the lead is saved if email fails. The signed webhook route `/api/webhooks/resend` verifies Svix signatures, stores event IDs idempotently, and updates accepted messages with delivery/bounce outcomes. Admin can inspect recent statuses and manually retry failed messages up to five attempts. “Accepted” means Resend accepted the request, not delivered; actual delivery requires a real configured sender, provider response and webhook. Retries are manual, not scheduled.

## DeepSeek receptionist

Set `DEEPSEEK_API_KEY` server-side, with optional `DEEPSEEK_MODEL` (defaults to `deepseek-chat`). The key is never returned to the browser. The `/receptionist` page uses text plus optional browser speech recognition and speech synthesis. Recognition is browser-dependent and may use the browser vendor's service; typed chat remains available. The server offers a read-only appointment-availability tool; it does not let model output write bookings or claim a reservation. Likely PHI/identifier patterns are refused before forwarding, but this is not a PHI-safe service and pattern filters cannot guarantee detection of every sensitive disclosure. Do not enter patient, claim, account, or health information. No diagnosis, account access, payment, or patient-record functionality is provided.

## Appointments

The additive SQLite migrations `0001_appointments_availability.sql`, `0002_availability_exceptions.sql`, `0003_resend_notification_events.sql`, and `0004_appointment_duration_required.sql` add appointment types, weekly windows, local-date exceptions, bookings/history, and email notification/event tracking; the final migration removes a placeholder duration default while preserving rows and references. Configure a real IANA timezone in admin Settings (which overrides `APPOINTMENT_TIMEZONE`) before use. No assumed timezone, business hours, or appointment duration is supplied. In admin Settings, explicitly set appointment durations and weekly hours using local minutes after midnight (15-minute aligned); manage blackout dates and date-specific hours; disable incorrect entries rather than deleting history. The public `/appointments` page displays configured 14-day availability and accepts name/email/optional phone only. Avoid PHI. The admin Appointments tab lists, confirms, cancels and records completion/no-show status changes.

Booking requests re-check active type, configured local availability and interval conflicts in a database transaction; concurrent SQLite lock conflicts fail closed as HTTP 409. The isolated integration test verifies two simultaneous submissions for one slot cannot both succeed. This is a self-hosted SQLite booking system, not a calendar sync, confirmed email reminder service, or external appointment provider. Verify timezone/DST behavior and business policies in staging before launch.

## Admin first-login

Admin bootstrap still requires `ADMIN_BOOTSTRAP_PASSWORD` only on an empty database and a separately generated 32+ character `ADMIN_SESSION_SECRET`. Remove the bootstrap setting after first successful initialization. Password/session code is covered by unit/security tests, but production first-login has not been exercised: this workspace has no access to the actual VPS database, reverse-proxy logs, or deployment secrets. Keep production HTTPS and secure-cookie settings enabled.
