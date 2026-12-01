CREATE TABLE `tms_alerts` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`alert_type` text NOT NULL,
	`severity` text DEFAULT 'Medium' NOT NULL,
	`summary` text NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`owner` text DEFAULT 'Control Tower' NOT NULL,
	`acknowledged_at` text DEFAULT '' NOT NULL,
	`resolved_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_alerts_status_severity` ON `tms_alerts` (`status`,`severity`,`created_at`);--> statement-breakpoint
CREATE TABLE `tms_approval_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`approval_type` text NOT NULL,
	`requested_amount` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'Pending' NOT NULL,
	`requested_by` text NOT NULL,
	`approver_role` text NOT NULL,
	`decision_note` text DEFAULT '' NOT NULL,
	`decided_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_approval_tasks_status_role` ON `tms_approval_tasks` (`status`,`approver_role`,`created_at`);--> statement-breakpoint
CREATE TABLE `tms_audit_log` (
	`id` text PRIMARY KEY NOT NULL,
	`actor` text NOT NULL,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`summary` text NOT NULL,
	`before_json` text DEFAULT '' NOT NULL,
	`after_json` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_audit_log_entity_time` ON `tms_audit_log` (`entity_type`,`entity_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `tms_branches` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`city` text NOT NULL,
	`state` text DEFAULT '' NOT NULL,
	`gstin` text DEFAULT '' NOT NULL,
	`lr_prefix` text DEFAULT 'SL' NOT NULL,
	`invoice_prefix` text DEFAULT 'SL' NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_branches_code_unique` ON `tms_branches` (`code`);--> statement-breakpoint
CREATE TABLE `tms_drivers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`licence_number` text NOT NULL,
	`licence_valid_until` text NOT NULL,
	`supplier_id` text NOT NULL,
	`bank_status` text DEFAULT 'Pending' NOT NULL,
	`kyc_status` text DEFAULT 'Pending' NOT NULL,
	`rating` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_drivers_phone_unique` ON `tms_drivers` (`phone`);--> statement-breakpoint
CREATE UNIQUE INDEX `tms_drivers_licence_number_unique` ON `tms_drivers` (`licence_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_drivers_supplier_status` ON `tms_drivers` (`supplier_id`,`status`);--> statement-breakpoint
CREATE TABLE `tms_exim_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`job_number` text NOT NULL,
	`client_id` text NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`movement_type` text NOT NULL,
	`container_number` text NOT NULL,
	`container_size` text NOT NULL,
	`seal_number` text DEFAULT '' NOT NULL,
	`shipping_line` text DEFAULT '' NOT NULL,
	`port_cfs` text NOT NULL,
	`free_days` integer DEFAULT 0 NOT NULL,
	`return_by` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_exim_jobs_job_number_unique` ON `tms_exim_jobs` (`job_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_exim_jobs_status_return` ON `tms_exim_jobs` (`status`,`return_by`);--> statement-breakpoint
CREATE TABLE `tms_file_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`document_id` text NOT NULL,
	`storage_key` text NOT NULL,
	`file_name` text NOT NULL,
	`content_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`uploaded_by` text NOT NULL,
	`uploaded_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_file_assets_storage_key_unique` ON `tms_file_assets` (`storage_key`);--> statement-breakpoint
CREATE INDEX `idx_tms_file_assets_document` ON `tms_file_assets` (`document_id`);--> statement-breakpoint
CREATE TABLE `tms_fleet_costs` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`vehicle_id` text NOT NULL,
	`cost_type` text NOT NULL,
	`quantity` text DEFAULT '' NOT NULL,
	`amount` integer NOT NULL,
	`odometer_km` integer DEFAULT 0 NOT NULL,
	`vendor_name` text DEFAULT '' NOT NULL,
	`reference` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Recorded' NOT NULL,
	`occurred_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_fleet_costs_trip_type` ON `tms_fleet_costs` (`trip_id`,`cost_type`);--> statement-breakpoint
CREATE TABLE `tms_integration_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`integration` text NOT NULL,
	`job_type` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`status` text DEFAULT 'Queued' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`last_error` text DEFAULT '' NOT NULL,
	`payload_json` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_integration_jobs_status_updated` ON `tms_integration_jobs` (`status`,`updated_at`);--> statement-breakpoint
CREATE TABLE `tms_lr_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`lr_number` text NOT NULL,
	`trip_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`consignor` text NOT NULL,
	`consignee` text NOT NULL,
	`goods_description` text NOT NULL,
	`packages` integer DEFAULT 1 NOT NULL,
	`actual_weight` integer DEFAULT 0 NOT NULL,
	`charged_weight` integer DEFAULT 0 NOT NULL,
	`invoice_number` text DEFAULT '' NOT NULL,
	`eway_bill_number` text DEFAULT '' NOT NULL,
	`eway_valid_until` text DEFAULT '' NOT NULL,
	`risk_type` text DEFAULT 'Owner risk' NOT NULL,
	`status` text DEFAULT 'Issued' NOT NULL,
	`issued_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`issued_by` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_lr_documents_lr_number_unique` ON `tms_lr_documents` (`lr_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `tms_lr_documents_trip_id_unique` ON `tms_lr_documents` (`trip_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_lr_documents_eway_validity` ON `tms_lr_documents` (`eway_valid_until`,`status`);--> statement-breakpoint
CREATE TABLE `tms_ltl_consignments` (
	`id` text PRIMARY KEY NOT NULL,
	`consignment_number` text NOT NULL,
	`client_id` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`packages` integer NOT NULL,
	`weight_kg` integer NOT NULL,
	`volume_cft` integer DEFAULT 0 NOT NULL,
	`freight_amount` integer NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Booked' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_ltl_consignments_consignment_number_unique` ON `tms_ltl_consignments` (`consignment_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_ltl_consignments_status_route` ON `tms_ltl_consignments` (`status`,`origin`,`destination`);--> statement-breakpoint
CREATE TABLE `tms_sales_quotes` (
	`id` text PRIMARY KEY NOT NULL,
	`quote_number` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`client_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`material` text NOT NULL,
	`quoted_rate` integer NOT NULL,
	`validity_date` text NOT NULL,
	`transit_hours` integer DEFAULT 24 NOT NULL,
	`status` text DEFAULT 'Draft' NOT NULL,
	`client_reference` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`created_by` text NOT NULL,
	`approved_by` text DEFAULT '' NOT NULL,
	`converted_indent_id` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_sales_quotes_quote_number_unique` ON `tms_sales_quotes` (`quote_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_sales_quotes_client_status` ON `tms_sales_quotes` (`client_id`,`status`,`validity_date`);--> statement-breakpoint
CREATE TABLE `tms_tracking_pings` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`source` text NOT NULL,
	`latitude` text NOT NULL,
	`longitude` text NOT NULL,
	`location_text` text DEFAULT '' NOT NULL,
	`speed_kph` integer DEFAULT 0 NOT NULL,
	`heading` integer DEFAULT 0 NOT NULL,
	`event_at` text NOT NULL,
	`received_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_tracking_pings_trip_time` ON `tms_tracking_pings` (`trip_id`,`event_at`);--> statement-breakpoint
CREATE TABLE `tms_users` (
	`id` text PRIMARY KEY NOT NULL,
	`branch_id` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`role` text NOT NULL,
	`department` text NOT NULL,
	`approval_limit` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_users_email_unique` ON `tms_users` (`email`);--> statement-breakpoint
CREATE INDEX `idx_tms_users_branch_role` ON `tms_users` (`branch_id`,`role`);--> statement-breakpoint
CREATE TABLE `tms_vendor_bids` (
	`id` text PRIMARY KEY NOT NULL,
	`rfq_id` text NOT NULL,
	`supplier_id` text NOT NULL,
	`vehicle_id` text DEFAULT '' NOT NULL,
	`amount` integer NOT NULL,
	`advance_requested` integer DEFAULT 0 NOT NULL,
	`reporting_at` text NOT NULL,
	`status` text DEFAULT 'Submitted' NOT NULL,
	`source_channel` text DEFAULT 'Phone' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_vendor_bids_rfq_status` ON `tms_vendor_bids` (`rfq_id`,`status`);--> statement-breakpoint
CREATE TABLE `tms_vendor_rfqs` (
	`id` text PRIMARY KEY NOT NULL,
	`rfq_number` text NOT NULL,
	`indent_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`closes_at` text NOT NULL,
	`target_rate` integer DEFAULT 0 NOT NULL,
	`invited_supplier_ids` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`awarded_bid_id` text DEFAULT '' NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_vendor_rfqs_rfq_number_unique` ON `tms_vendor_rfqs` (`rfq_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_vendor_rfqs_indent_status` ON `tms_vendor_rfqs` (`indent_id`,`status`);