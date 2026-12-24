PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_appointment_types` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`duration_minutes` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_appointment_types`("id", "name", "duration_minutes", "active", "created_at") SELECT "id", "name", "duration_minutes", "active", "created_at" FROM `appointment_types`;--> statement-breakpoint
DROP TABLE `appointment_types`;--> statement-breakpoint
ALTER TABLE `__new_appointment_types` RENAME TO `appointment_types`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `appointment_types_name_unique` ON `appointment_types` (`name`);