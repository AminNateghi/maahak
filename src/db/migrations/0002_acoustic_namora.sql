ALTER TABLE `profile` ADD `cycle_notifications_enabled` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `notify_period_day_before` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `notify_period_day_of` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `notify_pms_day_before` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `notify_pms_day_of` integer DEFAULT true NOT NULL;