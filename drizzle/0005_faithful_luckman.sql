CREATE TABLE `mail_provider_events` (
	`id` text PRIMARY KEY NOT NULL,
	`provider` text NOT NULL,
	`event_type` text NOT NULL,
	`provider_message_id` text DEFAULT '' NOT NULL,
	`payload_created_at` text DEFAULT '' NOT NULL,
	`processed_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_mail_provider_events_message` ON `mail_provider_events` (`provider`,`provider_message_id`);--> statement-breakpoint
ALTER TABLE `mail_messages` ADD `provider` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `mail_messages` ADD `provider_message_id` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `mail_messages` ADD `delivery_error` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `mail_messages` ADD `provider_event_at` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX `idx_mail_messages_provider_id` ON `mail_messages` (`provider`,`provider_message_id`);--> statement-breakpoint
ALTER TABLE `mail_threads` ADD `provider_reference` text DEFAULT '' NOT NULL;