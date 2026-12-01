CREATE INDEX `idx_indents_status_reporting` ON `indents` (`status`,`reporting_at`);--> statement-breakpoint
CREATE INDEX `idx_ledger_status` ON `ledger_entries` (`status`);--> statement-breakpoint
CREATE INDEX `idx_quotes_indent_id` ON `quotes` (`indent_id`);--> statement-breakpoint
CREATE INDEX `idx_trips_status` ON `trips` (`status`);--> statement-breakpoint
CREATE INDEX `idx_vehicles_availability` ON `vehicles` (`availability`);--> statement-breakpoint
PRAGMA optimize;
