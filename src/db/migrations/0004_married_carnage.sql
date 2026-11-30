ALTER TABLE `daily_logs` ADD `symptom_intensity` integer;--> statement-breakpoint
ALTER TABLE `period_starts` ADD `end_date` text;--> statement-breakpoint
ALTER TABLE `profile` ADD `hygiene_reminder_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `hygiene_reminder_interval_hours` integer DEFAULT 4 NOT NULL;