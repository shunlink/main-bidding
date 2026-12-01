CREATE TABLE `documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`trip_id` text NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`status` text DEFAULT 'Available' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `indents` (
	`id` text PRIMARY KEY NOT NULL,
	`customer` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`material` text NOT NULL,
	`weight_tonnes` integer DEFAULT 0 NOT NULL,
	`vehicles_required` integer DEFAULT 1 NOT NULL,
	`sell_rate` integer DEFAULT 0 NOT NULL,
	`buy_rate` integer DEFAULT 0 NOT NULL,
	`reporting_at` text NOT NULL,
	`status` text DEFAULT 'Sourcing' NOT NULL,
	`owner` text DEFAULT 'AK' NOT NULL,
	`priority` text DEFAULT 'Normal' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`partner_id` text,
	`vehicle_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ledger_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`indent_id` text NOT NULL,
	`counterparty` text NOT NULL,
	`entry_type` text NOT NULL,
	`amount` integer NOT NULL,
	`status` text DEFAULT 'Due' NOT NULL,
	`due_at` text NOT NULL,
	`reference` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `partners` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`city` text NOT NULL,
	`rating` integer DEFAULT 0 NOT NULL,
	`verified` integer DEFAULT false NOT NULL,
	`preferred_lanes` text DEFAULT '' NOT NULL,
	`fleet_size` integer DEFAULT 0 NOT NULL,
	`on_time_rate` integer DEFAULT 0 NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`indent_id` text NOT NULL,
	`partner_id` text NOT NULL,
	`amount` integer NOT NULL,
	`reporting_at` text NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trips` (
	`id` text PRIMARY KEY NOT NULL,
	`indent_id` text NOT NULL,
	`partner_id` text NOT NULL,
	`vehicle_id` text NOT NULL,
	`status` text DEFAULT 'Vehicle assigned' NOT NULL,
	`milestone_index` integer DEFAULT 0 NOT NULL,
	`eta` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`tracking_status` text DEFAULT 'Awaiting driver' NOT NULL,
	`pod_status` text DEFAULT 'Pending' NOT NULL,
	`started_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trips_indent_id_unique` ON `trips` (`indent_id`);--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`partner_id` text NOT NULL,
	`type` text NOT NULL,
	`capacity` text NOT NULL,
	`current_city` text NOT NULL,
	`availability` text DEFAULT 'Available' NOT NULL,
	`driver_name` text NOT NULL,
	`driver_phone` text NOT NULL,
	`document_status` text DEFAULT 'Verified' NOT NULL
);
