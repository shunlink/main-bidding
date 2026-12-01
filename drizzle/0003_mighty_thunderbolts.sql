CREATE TABLE `mail_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`thread_id` text NOT NULL,
	`direction` text NOT NULL,
	`sender_name` text DEFAULT '' NOT NULL,
	`from_email` text DEFAULT '' NOT NULL,
	`to_email` text DEFAULT '' NOT NULL,
	`body` text NOT NULL,
	`delivery_status` text DEFAULT 'Received' NOT NULL,
	`created_by` text DEFAULT 'System' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_mail_messages_thread_created` ON `mail_messages` (`thread_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `mail_threads` (
	`id` text PRIMARY KEY NOT NULL,
	`mailbox_id` text NOT NULL,
	`subject` text NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`contact_email` text NOT NULL,
	`company` text DEFAULT '' NOT NULL,
	`preview` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`priority` text DEFAULT 'Normal' NOT NULL,
	`assigned_to` text DEFAULT 'Unassigned' NOT NULL,
	`linked_type` text DEFAULT '' NOT NULL,
	`linked_id` text DEFAULT '' NOT NULL,
	`unread_count` integer DEFAULT 0 NOT NULL,
	`last_message_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_mail_threads_mailbox_updated` ON `mail_threads` (`mailbox_id`,`last_message_at`);--> statement-breakpoint
CREATE INDEX `idx_mail_threads_status` ON `mail_threads` (`status`);--> statement-breakpoint
CREATE TABLE `mailboxes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`address` text NOT NULL,
	`purpose` text DEFAULT '' NOT NULL,
	`color` text DEFAULT 'blue' NOT NULL,
	`active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mailboxes_address_unique` ON `mailboxes` (`address`);