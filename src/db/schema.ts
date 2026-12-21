import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Leads captured from consultation / audit / contact / callback forms.
 */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    fullName: varchar("full_name", { length: 160 }).notNull(),
    email: varchar("email", { length: 200 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    practiceName: varchar("practice_name", { length: 200 }),
    specialty: varchar("specialty", { length: 120 }),
    service: varchar("service", { length: 120 }),
    monthlyClaims: varchar("monthly_claims", { length: 60 }),
    providers: varchar("providers", { length: 40 }),
    currentSetup: varchar("current_setup", { length: 80 }),
    intent: varchar("intent", { length: 40 }).notNull().default("general"),
    landingPage: varchar("landing_page", { length: 200 }),
    utmSource: varchar("utm_source", { length: 80 }),
    utmMedium: varchar("utm_medium", { length: 80 }),
    utmCampaign: varchar("utm_campaign", { length: 120 }),
    monthlyCollections: numeric("monthly_collections", { precision: 12, scale: 2 }),
    estimatedRecovery: numeric("estimated_recovery", { precision: 12, scale: 2 }),
    message: text("message"),
    source: varchar("source", { length: 60 }).notNull().default("website"),
    status: varchar("status", { length: 30 }).notNull().default("new"),
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("leads_created_at_idx").on(table.createdAt)],
);

/**
 * Newsletter / insight list subscribers.
 */
export const leadStatusChanges = pgTable(
  "lead_status_changes",
  {
    id: serial("id").primaryKey(),
    leadId: integer("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
    previousStatus: varchar("previous_status", { length: 30 }).notNull(),
    nextStatus: varchar("next_status", { length: 30 }).notNull(),
    changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("lead_status_changes_lead_idx").on(table.leadId, table.changedAt)],
);

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  source: varchar("source", { length: 60 }).notNull().default("footer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Patient billing statements used by the Patient Helpdesk lookup.
 * Only non-sensitive demo data is stored for this experience.
 */
export const patientStatements = pgTable(
  "patient_statements",
  {
    id: serial("id").primaryKey(),
    statementNumber: varchar("statement_number", { length: 40 }).notNull().unique(),
    lastName: varchar("last_name", { length: 120 }).notNull(),
    dateOfBirth: varchar("date_of_birth", { length: 10 }).notNull(),
    provider: varchar("provider", { length: 160 }).notNull(),
    serviceDate: varchar("service_date", { length: 20 }).notNull(),
    description: varchar("description", { length: 200 }).notNull(),
    totalCharges: numeric("total_charges", { precision: 10, scale: 2 }).notNull(),
    insurancePaid: numeric("insurance_paid", { precision: 10, scale: 2 }).notNull(),
    patientBalance: numeric("patient_balance", { precision: 10, scale: 2 }).notNull(),
    insuranceStatus: varchar("insurance_status", { length: 80 }).notNull(),
    dueDate: varchar("due_date", { length: 20 }).notNull(),
    paid: boolean("paid").notNull().default(false),
    lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("statements_number_idx").on(table.statementNumber)],
);

/**
 * Blog / insight articles managed from the admin console.
 * `content` holds a JSON array of blocks: paragraph, h2, list or quote.
 */
export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    title: varchar("title", { length: 240 }).notNull(),
    excerpt: text("excerpt").notNull(),
    category: varchar("category", { length: 80 }).notNull().default("Insights"),
    author: varchar("author", { length: 120 }).notNull().default("TruPaid Revenue Team"),
    authorRole: varchar("author_role", { length: 120 }).notNull().default("RCM leadership"),
    image: text("image").notNull().default("/images/hero-clinic.jpg"),
    readTime: varchar("read_time", { length: 40 }).notNull().default("5 min read"),
    content: text("content").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    views: integer("views").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("articles_status_idx").on(table.status)],
);

/**
 * Lightweight, privacy-conscious page-view events for the traffic dashboard.
 * No cookies, no personal identifiers — path + referrer host only.
 */
export const pageViews = pgTable(
  "page_views",
  {
    id: serial("id").primaryKey(),
    path: varchar("path", { length: 300 }).notNull(),
    referrer: varchar("referrer", { length: 200 }),
    device: varchar("device", { length: 20 }).notNull().default("desktop"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("page_views_created_idx").on(table.createdAt)],
);

/**
 * Conversion events (first-party). Used to measure successful actions such as
 * form submissions, phone clicks and CTA clicks. No personal data or PHI.
 */
export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 60 }).notNull(),
    label: varchar("label", { length: 120 }),
    path: varchar("path", { length: 200 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("events_name_idx").on(table.name)],
);

export type ConversionEvent = typeof events.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type PatientStatement = typeof patientStatements.$inferSelect;
