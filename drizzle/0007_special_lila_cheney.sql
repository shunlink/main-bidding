CREATE TABLE `tms_client_contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`sell_rate` integer NOT NULL,
	`detention_rate` integer DEFAULT 0 NOT NULL,
	`transit_hours` integer DEFAULT 24 NOT NULL,
	`valid_from` text NOT NULL,
	`valid_to` text NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_client_contracts_lane` ON `tms_client_contracts` (`client_id`,`origin`,`destination`,`vehicle_type`);--> statement-breakpoint
CREATE TABLE `tms_client_invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`invoice_number` text NOT NULL,
	`trip_id` text NOT NULL,
	`client_id` text NOT NULL,
	`taxable_amount` integer NOT NULL,
	`tax_amount` integer DEFAULT 0 NOT NULL,
	`total_amount` integer NOT NULL,
	`invoice_date` text NOT NULL,
	`due_date` text NOT NULL,
	`status` text DEFAULT 'Draft' NOT NULL,
	`received_amount` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_client_invoices_invoice_number_unique` ON `tms_client_invoices` (`invoice_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `tms_client_invoices_trip_id_unique` ON `tms_client_invoices` (`trip_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_client_invoices_status_due` ON `tms_client_invoices` (`status`,`due_date`);--> statement-breakpoint
CREATE TABLE `tms_client_locations` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`name` text NOT NULL,
	`location_type` text DEFAULT 'Plant' NOT NULL,
	`city` text NOT NULL,
	`state` text DEFAULT '' NOT NULL,
	`pincode` text DEFAULT '' NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_client_locations_client` ON `tms_client_locations` (`client_id`);--> statement-breakpoint
CREATE TABLE `tms_clients` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`gstin` text DEFAULT '' NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`credit_days` integer DEFAULT 30 NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_clients_code_unique` ON `tms_clients` (`code`);--> statement-breakpoint
CREATE INDEX `idx_tms_clients_status_name` ON `tms_clients` (`status`,`name`);--> statement-breakpoint
CREATE TABLE `tms_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`document_type` text NOT NULL,
	`document_number` text DEFAULT '' NOT NULL,
	`file_name` text DEFAULT '' NOT NULL,
	`valid_until` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Pending' NOT NULL,
	`verified_by` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_documents_entity` ON `tms_documents` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_documents_status_validity` ON `tms_documents` (`status`,`valid_until`);--> statement-breakpoint
CREATE TABLE `tms_exceptions` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`category` text NOT NULL,
	`severity` text DEFAULT 'Medium' NOT NULL,
	`summary` text NOT NULL,
	`owner` text DEFAULT 'Control Tower' NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`due_at` text NOT NULL,
	`resolution` text DEFAULT '' NOT NULL,
	`resolved_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_exceptions_status_severity` ON `tms_exceptions` (`status`,`severity`);--> statement-breakpoint
CREATE INDEX `idx_tms_exceptions_trip` ON `tms_exceptions` (`trip_id`);--> statement-breakpoint
CREATE TABLE `tms_indents` (
	`id` text PRIMARY KEY NOT NULL,
	`indent_number` text NOT NULL,
	`client_id` text NOT NULL,
	`client_reference` text DEFAULT '' NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`material` text NOT NULL,
	`weight_tonnes` integer DEFAULT 0 NOT NULL,
	`vehicles_required` integer DEFAULT 1 NOT NULL,
	`vehicles_placed` integer DEFAULT 0 NOT NULL,
	`sell_rate` integer NOT NULL,
	`reporting_at` text NOT NULL,
	`priority` text DEFAULT 'Normal' NOT NULL,
	`status` text DEFAULT 'Sourcing' NOT NULL,
	`owner` text DEFAULT 'Placement Desk' NOT NULL,
	`instructions` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_indents_indent_number_unique` ON `tms_indents` (`indent_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_indents_status_reporting` ON `tms_indents` (`status`,`reporting_at`);--> statement-breakpoint
CREATE INDEX `idx_tms_indents_client` ON `tms_indents` (`client_id`);--> statement-breakpoint
CREATE TABLE `tms_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`direction` text NOT NULL,
	`counterparty_type` text NOT NULL,
	`counterparty_id` text NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`amount` integer NOT NULL,
	`payment_mode` text NOT NULL,
	`reference` text NOT NULL,
	`paid_at` text NOT NULL,
	`status` text DEFAULT 'Completed' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_payments_direction_date` ON `tms_payments` (`direction`,`paid_at`);--> statement-breakpoint
CREATE TABLE `tms_placements` (
	`id` text PRIMARY KEY NOT NULL,
	`indent_id` text NOT NULL,
	`supplier_id` text NOT NULL,
	`vehicle_id` text NOT NULL,
	`buy_rate` integer NOT NULL,
	`advance_amount` integer DEFAULT 0 NOT NULL,
	`source_type` text DEFAULT 'Market' NOT NULL,
	`status` text DEFAULT 'Confirmed' NOT NULL,
	`confirmation_note` text DEFAULT '' NOT NULL,
	`placed_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_placements_indent` ON `tms_placements` (`indent_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_tms_placements_vehicle_indent` ON `tms_placements` (`vehicle_id`,`indent_id`);--> statement-breakpoint
CREATE TABLE `tms_supplier_bills` (
	`id` text PRIMARY KEY NOT NULL,
	`bill_number` text NOT NULL,
	`trip_id` text NOT NULL,
	`supplier_id` text NOT NULL,
	`billed_amount` integer NOT NULL,
	`approved_amount` integer DEFAULT 0 NOT NULL,
	`advance_adjusted` integer DEFAULT 0 NOT NULL,
	`balance_payable` integer DEFAULT 0 NOT NULL,
	`audit_status` text DEFAULT 'Pending audit' NOT NULL,
	`payment_status` text DEFAULT 'Blocked' NOT NULL,
	`bill_date` text NOT NULL,
	`due_date` text NOT NULL,
	`audit_note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_supplier_bills_trip_id_unique` ON `tms_supplier_bills` (`trip_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_supplier_bills_audit_due` ON `tms_supplier_bills` (`audit_status`,`due_date`);--> statement-breakpoint
CREATE TABLE `tms_suppliers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`supplier_type` text NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`phone` text NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`pan` text DEFAULT '' NOT NULL,
	`gstin` text DEFAULT '' NOT NULL,
	`bank_status` text DEFAULT 'Pending' NOT NULL,
	`kyc_status` text DEFAULT 'Pending' NOT NULL,
	`rating` integer DEFAULT 0 NOT NULL,
	`on_time_rate` integer DEFAULT 0 NOT NULL,
	`active_vehicles` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_suppliers_type_status` ON `tms_suppliers` (`supplier_type`,`status`);--> statement-breakpoint
CREATE INDEX `idx_tms_suppliers_phone` ON `tms_suppliers` (`phone`);--> statement-breakpoint
CREATE TABLE `tms_trip_events` (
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
CREATE INDEX `idx_tms_trip_events_trip_time` ON `tms_trip_events` (`trip_id`,`occurred_at`);--> statement-breakpoint
CREATE TABLE `tms_trip_expenses` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`expense_type` text NOT NULL,
	`amount` integer NOT NULL,
	`paid_to` text NOT NULL,
	`payment_mode` text DEFAULT 'UPI' NOT NULL,
	`reference` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Recorded' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_trip_expenses_trip` ON `tms_trip_expenses` (`trip_id`);--> statement-breakpoint
CREATE TABLE `tms_trips` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_number` text NOT NULL,
	`placement_id` text NOT NULL,
	`indent_id` text NOT NULL,
	`client_id` text NOT NULL,
	`supplier_id` text NOT NULL,
	`vehicle_id` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`status` text DEFAULT 'Vehicle assigned' NOT NULL,
	`milestone_index` integer DEFAULT 0 NOT NULL,
	`eta` text NOT NULL,
	`tracking_status` text DEFAULT 'Awaiting driver consent' NOT NULL,
	`pod_status` text DEFAULT 'Pending' NOT NULL,
	`client_amount` integer NOT NULL,
	`supplier_amount` integer NOT NULL,
	`total_expenses` integer DEFAULT 0 NOT NULL,
	`last_location` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_trips_trip_number_unique` ON `tms_trips` (`trip_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `tms_trips_placement_id_unique` ON `tms_trips` (`placement_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_trips_status_updated` ON `tms_trips` (`status`,`updated_at`);--> statement-breakpoint
CREATE TABLE `tms_vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`registration_number` text NOT NULL,
	`supplier_id` text NOT NULL,
	`owner_name` text NOT NULL,
	`owner_phone` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`capacity_tonnes` integer DEFAULT 0 NOT NULL,
	`current_city` text DEFAULT '' NOT NULL,
	`availability` text DEFAULT 'Available' NOT NULL,
	`document_status` text DEFAULT 'Pending' NOT NULL,
	`driver_name` text DEFAULT '' NOT NULL,
	`driver_phone` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_vehicles_registration_number_unique` ON `tms_vehicles` (`registration_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_vehicles_supplier_availability` ON `tms_vehicles` (`supplier_id`,`availability`);