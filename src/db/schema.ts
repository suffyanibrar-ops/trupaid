import { sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const createdAt = () => integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull(), email: text("email").notNull(), phone: text("phone"),
  practiceName: text("practice_name"), specialty: text("specialty"), service: text("service"),
  monthlyClaims: text("monthly_claims"), providers: text("providers"), currentSetup: text("current_setup"),
  intent: text("intent").notNull().default("general"), landingPage: text("landing_page"),
  utmSource: text("utm_source"), utmMedium: text("utm_medium"), utmCampaign: text("utm_campaign"),
  monthlyCollections: real("monthly_collections"), estimatedRecovery: real("estimated_recovery"),
  message: text("message"), source: text("source").notNull().default("website"),
  status: text("status").notNull().default("new"), isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
}, (t) => [index("leads_created_at_idx").on(t.createdAt), index("leads_email_lower_idx").on(sql`lower(${t.email})`), index("leads_status_idx").on(t.status), index("leads_source_idx").on(t.source)]);

export const leadStatusChanges = sqliteTable("lead_status_changes", {
  id: integer("id").primaryKey({ autoIncrement: true }), leadId: integer("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  previousStatus: text("previous_status").notNull(), nextStatus: text("next_status").notNull(), changedAt: integer("changed_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
}, (t) => [index("lead_status_changes_lead_idx").on(t.leadId, t.changedAt)]);

export const adminSessionRevocations = sqliteTable("admin_session_revocations", {
  tokenHash: text("token_hash").primaryKey(), expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
}, (t) => [index("admin_session_revocations_expiry_idx").on(t.expiresAt)]);
export const apiRateLimits = sqliteTable("api_rate_limits", {
  bucketKey: text("bucket_key").primaryKey(), hits: integer("hits").notNull(), windowStarted: integer("window_started", { mode: "timestamp_ms" }).notNull(), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
}, (t) => [index("api_rate_limits_updated_idx").on(t.updatedAt)]);
export const subscribers = sqliteTable("subscribers", { id: integer("id").primaryKey({ autoIncrement: true }), email: text("email").notNull(), source: text("source").notNull().default("footer"), createdAt: createdAt() }, (t) => [uniqueIndex("subscribers_email_unique").on(t.email)]);
export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }), slug: text("slug").notNull(), title: text("title").notNull(), excerpt: text("excerpt").notNull(),
  category: text("category").notNull().default("Insights"), author: text("author").notNull().default("TruPaid Revenue Team"), authorRole: text("author_role").notNull().default("RCM leadership"),
  image: text("image").notNull().default("/images/hero-clinic.jpg"), readTime: text("read_time").notNull().default("5 min read"), content: text("content").notNull(),
  status: text("status").notNull().default("draft"), featured: integer("featured", { mode: "boolean" }).notNull().default(false), views: integer("views").notNull().default(0),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }), createdAt: createdAt(), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
}, (t) => [uniqueIndex("articles_slug_unique").on(t.slug), index("articles_status_idx").on(t.status), index("articles_updated_idx").on(t.updatedAt)]);
export const pageViews = sqliteTable("page_views", { id: integer("id").primaryKey({ autoIncrement: true }), path: text("path").notNull(), referrer: text("referrer"), device: text("device").notNull().default("desktop"), createdAt: createdAt() }, (t) => [index("page_views_created_idx").on(t.createdAt), index("page_views_path_idx").on(t.path)]);
export const events = sqliteTable("events", { id: integer("id").primaryKey({ autoIncrement: true }), name: text("name").notNull(), label: text("label"), path: text("path"), createdAt: createdAt() }, (t) => [index("events_name_idx").on(t.name), index("events_created_idx").on(t.createdAt)]);
export const adminCredentials = sqliteTable("admin_credentials", { id: integer("id").primaryKey({ autoIncrement: true }), passwordHash: text("password_hash").notNull(), mustChangePassword: integer("must_change_password", { mode: "boolean" }).notNull().default(true), authVersion: integer("auth_version").notNull().default(0), passwordChangedAt: integer("password_changed_at", { mode: "timestamp_ms" }), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`) });
export const adminSettings = sqliteTable("admin_settings", { key: text("key").primaryKey(), value: text("value").notNull(), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`) });
export const emailNotifications = sqliteTable("email_notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }), idempotencyKey: text("idempotency_key").notNull(), kind: text("kind").notNull(), recipient: text("recipient").notNull(), subject: text("subject").notNull(), html: text("html").notNull(), providerId: text("provider_id"), status: text("status").notNull().default("queued"), attempts: integer("attempts").notNull().default(0), lastError: text("last_error"), createdAt: createdAt(), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
}, (t) => [uniqueIndex("email_notifications_idempotency_unique").on(t.idempotencyKey), index("email_notifications_status_updated_idx").on(t.status, t.updatedAt), index("email_notifications_provider_idx").on(t.providerId)]);
export const resendEvents = sqliteTable("resend_events", {
  eventId: text("event_id").primaryKey(), eventType: text("event_type").notNull(), providerId: text("provider_id"), createdAt: createdAt(),
}, (t) => [index("resend_events_provider_idx").on(t.providerId), index("resend_events_type_created_idx").on(t.eventType, t.createdAt)]);

export const appointmentTypes = sqliteTable("appointment_types", {
  id: integer("id").primaryKey({ autoIncrement: true }), name: text("name").notNull(), durationMinutes: integer("duration_minutes").notNull(), active: integer("active", { mode: "boolean" }).notNull().default(true), createdAt: createdAt(),
}, (t) => [uniqueIndex("appointment_types_name_unique").on(t.name)]);
export const availabilityWindows = sqliteTable("availability_windows", {
  id: integer("id").primaryKey({ autoIncrement: true }), weekday: integer("weekday").notNull(), startMinute: integer("start_minute").notNull(), endMinute: integer("end_minute").notNull(), active: integer("active", { mode: "boolean" }).notNull().default(true), createdAt: createdAt(),
}, (t) => [index("availability_weekday_active_idx").on(t.weekday, t.active)]);
export const appointments = sqliteTable("appointments", {
  id: integer("id").primaryKey({ autoIncrement: true }), appointmentTypeId: integer("appointment_type_id").notNull().references(() => appointmentTypes.id), fullName: text("full_name").notNull(), email: text("email").notNull(), phone: text("phone"), startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(), endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(), timezone: text("timezone").notNull(), status: text("status").notNull().default("booked"), source: text("source").notNull().default("website"), createdAt: createdAt(), updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`),
}, (t) => [index("appointments_starts_idx").on(t.startsAt), index("appointments_status_idx").on(t.status), index("appointments_overlap_idx").on(t.status, t.startsAt, t.endsAt)]);
export const availabilityExceptions = sqliteTable("availability_exceptions", {
  id: integer("id").primaryKey({ autoIncrement: true }), localDate: text("local_date").notNull(), kind: text("kind").notNull(), startMinute: integer("start_minute"), endMinute: integer("end_minute"), reason: text("reason"), active: integer("active", { mode: "boolean" }).notNull().default(true), createdAt: createdAt(),
}, (t) => [index("availability_exception_date_active_idx").on(t.localDate, t.active)]);
export const appointmentHistory = sqliteTable("appointment_history", {
  id: integer("id").primaryKey({ autoIncrement: true }), appointmentId: integer("appointment_id").notNull().references(() => appointments.id, { onDelete: "cascade" }), action: text("action").notNull(), details: text("details"), createdAt: createdAt(),
}, (t) => [index("appointment_history_appointment_idx").on(t.appointmentId, t.createdAt)]);
export const adminAuditLogs = sqliteTable("admin_audit_logs", { id: integer("id").primaryKey({ autoIncrement: true }), actor: text("actor").notNull().default("admin"), action: text("action").notNull(), entity: text("entity"), entityId: text("entity_id"), details: text("details"), createdAt: createdAt() }, (t) => [index("admin_audit_logs_created_idx").on(t.createdAt), index("admin_audit_logs_action_idx").on(t.action)]);
export type ConversionEvent = typeof events.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
