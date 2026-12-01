CREATE TABLE `tms_trip_contexts` (
	`trip_id` text PRIMARY KEY NOT NULL,
	`branch_id` text NOT NULL,
	`cost_centre_id` text DEFAULT '' NOT NULL,
	`assignment_source` text DEFAULT 'Operations' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_trip_contexts_branch_trip` ON `tms_trip_contexts` (`branch_id`,`trip_id`);