CREATE TABLE `email_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`idempotency_key` text NOT NULL,
	`kind` text NOT NULL,
	`recipient` text NOT NULL,
	`subject` text NOT NULL,
	`html` text NOT NULL,
	`provider_id` text,
	`status` text DEFAULT 'queued' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`last_error` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `email_notifications_idempotency_unique` ON `email_notifications` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `email_notifications_status_updated_idx` ON `email_notifications` (`status`,`updated_at`);--> statement-breakpoint
CREATE INDEX `email_notifications_provider_idx` ON `email_notifications` (`provider_id`);--> statement-breakpoint
CREATE TABLE `resend_events` (
	`event_id` text PRIMARY KEY NOT NULL,
	`event_type` text NOT NULL,
	`provider_id` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `resend_events_provider_idx` ON `resend_events` (`provider_id`);--> statement-breakpoint
CREATE INDEX `resend_events_type_created_idx` ON `resend_events` (`event_type`,`created_at`);