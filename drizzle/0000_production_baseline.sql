CREATE TABLE IF NOT EXISTS "admin_session_revocations" (
	"token_hash" varchar(64) PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "api_rate_limits" (
	"bucket_key" varchar(64) PRIMARY KEY NOT NULL,
	"hits" integer NOT NULL,
	"window_started" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(180) NOT NULL,
	"title" varchar(240) NOT NULL,
	"excerpt" text NOT NULL,
	"category" varchar(80) DEFAULT 'Insights' NOT NULL,
	"author" varchar(120) DEFAULT 'TruPaid Revenue Team' NOT NULL,
	"author_role" varchar(120) DEFAULT 'RCM leadership' NOT NULL,
	"image" text DEFAULT '/images/hero-clinic.jpg' NOT NULL,
	"read_time" varchar(40) DEFAULT '5 min read' NOT NULL,
	"content" text NOT NULL,
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(60) NOT NULL,
	"label" varchar(120),
	"path" varchar(200),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "lead_status_changes" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"previous_status" varchar(30) NOT NULL,
	"next_status" varchar(30) NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"full_name" varchar(160) NOT NULL,
	"email" varchar(200) NOT NULL,
	"phone" varchar(40),
	"practice_name" varchar(200),
	"specialty" varchar(120),
	"service" varchar(120),
	"monthly_claims" varchar(60),
	"providers" varchar(40),
	"current_setup" varchar(80),
	"intent" varchar(40) DEFAULT 'general' NOT NULL,
	"landing_page" varchar(200),
	"utm_source" varchar(80),
	"utm_medium" varchar(80),
	"utm_campaign" varchar(120),
	"monthly_collections" numeric(12, 2),
	"estimated_recovery" numeric(12, 2),
	"message" text,
	"source" varchar(60) DEFAULT 'website' NOT NULL,
	"status" varchar(30) DEFAULT 'new' NOT NULL,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "page_views" (
	"id" serial PRIMARY KEY NOT NULL,
	"path" varchar(300) NOT NULL,
	"referrer" varchar(200),
	"device" varchar(20) DEFAULT 'desktop' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(200) NOT NULL,
	"source" varchar(60) DEFAULT 'footer' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lead_status_changes_lead_id_leads_id_fk'
      AND conrelid = 'lead_status_changes'::regclass
  ) THEN
    ALTER TABLE "lead_status_changes" ADD CONSTRAINT "lead_status_changes_lead_id_leads_id_fk"
      FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  END IF;
END $$;--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS providers varchar(40);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS current_setup varchar(80);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS intent varchar(40) NOT NULL DEFAULT 'general';--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS landing_page varchar(200);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_source varchar(80);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_medium varchar(80);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_campaign varchar(120);--> statement-breakpoint
ALTER TABLE leads ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;--> statement-breakpoint
ALTER TABLE articles ALTER COLUMN published_at DROP NOT NULL;--> statement-breakpoint
ALTER TABLE articles ALTER COLUMN published_at DROP DEFAULT;--> statement-breakpoint
UPDATE articles SET published_at = NULL WHERE status <> 'published';--> statement-breakpoint
UPDATE articles SET published_at = created_at WHERE status = 'published' AND published_at IS NULL;--> statement-breakpoint
UPDATE leads SET is_demo = true WHERE is_demo = false AND lower(email) IN ('dana@riversidefamilymed.com', 'mlee@hartfordcardio.com');--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "admin_session_revocations_expiry_idx" ON "admin_session_revocations" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "api_rate_limits_updated_idx" ON "api_rate_limits" USING btree ("updated_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "articles_status_idx" ON "articles" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "events_name_idx" ON "events" USING btree ("name");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "lead_status_changes_lead_idx" ON "lead_status_changes" USING btree ("lead_id","changed_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "leads_created_at_idx" ON "leads" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "leads_email_lower_idx" ON "leads" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "page_views_created_idx" ON "page_views" USING btree ("created_at");