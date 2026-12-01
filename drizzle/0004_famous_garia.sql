CREATE TABLE `mail_login_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`attempt_key` text NOT NULL,
	`succeeded` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_mail_login_attempts_key_created` ON `mail_login_attempts` (`attempt_key`,`created_at`);--> statement-breakpoint
CREATE TABLE `mail_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mail_sessions_token_hash_unique` ON `mail_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_mail_sessions_user_expires` ON `mail_sessions` (`user_id`,`expires_at`);--> statement-breakpoint
CREATE TABLE `mail_thread_preferences` (
	`user_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`starred` integer DEFAULT false NOT NULL,
	`archived` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_mail_thread_preferences_user_thread` ON `mail_thread_preferences` (`user_id`,`thread_id`);--> statement-breakpoint
CREATE TABLE `mail_user_mailboxes` (
	`user_id` text NOT NULL,
	`mailbox_id` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_mail_user_mailboxes_user_mailbox` ON `mail_user_mailboxes` (`user_id`,`mailbox_id`);--> statement-breakpoint
CREATE INDEX `idx_mail_user_mailboxes_mailbox` ON `mail_user_mailboxes` (`mailbox_id`);--> statement-breakpoint
CREATE TABLE `mail_users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text DEFAULT '' NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mail_users_email_unique` ON `mail_users` (`email`);