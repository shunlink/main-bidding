CREATE TABLE `compliance_records` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`document_type` text NOT NULL,
	`document_number` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Pending' NOT NULL,
	`valid_until` text DEFAULT '' NOT NULL,
	`verified_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_compliance_entity` ON `compliance_records` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `idx_compliance_status_validity` ON `compliance_records` (`status`,`valid_until`);--> statement-breakpoint
CREATE TABLE `contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text NOT NULL,
	`lane` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`sell_rate` integer NOT NULL,
	`effective_from` text NOT NULL,
	`effective_to` text NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_contracts_customer_status` ON `contracts` (`customer_id`,`status`);--> statement-breakpoint
CREATE TABLE `customer_locations` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text NOT NULL,
	`name` text NOT NULL,
	`location_type` text DEFAULT 'Plant' NOT NULL,
	`city` text NOT NULL,
	`state` text DEFAULT '' NOT NULL,
	`pincode` text DEFAULT '' NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_customer_locations_customer` ON `customer_locations` (`customer_id`);--> statement-breakpoint
CREATE TABLE `customers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`short_code` text DEFAULT '' NOT NULL,
	`gstin` text DEFAULT '' NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`credit_days` integer DEFAULT 30 NOT NULL,
	`credit_limit` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_customers_status_name` ON `customers` (`status`,`name`);--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`invoice_number` text NOT NULL,
	`indent_id` text NOT NULL,
	`trip_id` text NOT NULL,
	`customer` text NOT NULL,
	`amount` integer NOT NULL,
	`status` text DEFAULT 'Draft' NOT NULL,
	`invoice_date` text NOT NULL,
	`due_date` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_invoice_number_unique` ON `invoices` (`invoice_number`);--> statement-breakpoint
CREATE INDEX `idx_invoices_status_due` ON `invoices` (`status`,`due_date`);--> statement-breakpoint
CREATE INDEX `idx_invoices_trip` ON `invoices` (`trip_id`);--> statement-breakpoint
CREATE TABLE `settlements` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`partner_id` text NOT NULL,
	`gross_amount` integer NOT NULL,
	`advance_amount` integer DEFAULT 0 NOT NULL,
	`deductions` integer DEFAULT 0 NOT NULL,
	`payable_amount` integer NOT NULL,
	`status` text DEFAULT 'Pending POD' NOT NULL,
	`due_date` text NOT NULL,
	`reference` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_settlements_status_due` ON `settlements` (`status`,`due_date`);--> statement-breakpoint
CREATE INDEX `idx_settlements_trip` ON `settlements` (`trip_id`);--> statement-breakpoint
CREATE TABLE `trip_charges` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`charge_type` text NOT NULL,
	`charge_side` text NOT NULL,
	`amount` integer NOT NULL,
	`status` text DEFAULT 'Pending approval' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_trip_charges_trip_status` ON `trip_charges` (`trip_id`,`status`);--> statement-breakpoint
CREATE TABLE `trip_events` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`event_type` text NOT NULL,
	`status` text NOT NULL,
	`location` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`occurred_at` text NOT NULL,
	`created_by` text DEFAULT 'System' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_trip_events_trip_occurred` ON `trip_events` (`trip_id`,`occurred_at`);--> statement-breakpoint
CREATE TABLE `trip_exceptions` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`category` text NOT NULL,
	`severity` text DEFAULT 'Medium' NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`owner` text DEFAULT 'Control Tower' NOT NULL,
	`summary` text NOT NULL,
	`due_at` text NOT NULL,
	`resolved_at` text DEFAULT '' NOT NULL,
	`resolution` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_trip_exceptions_status_severity` ON `trip_exceptions` (`status`,`severity`);--> statement-breakpoint
CREATE INDEX `idx_trip_exceptions_trip` ON `trip_exceptions` (`trip_id`);