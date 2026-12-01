CREATE TABLE `tms_adjustment_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`note_number` text NOT NULL,
	`note_type` text NOT NULL,
	`invoice_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`taxable_amount` integer NOT NULL,
	`gst_amount` integer DEFAULT 0 NOT NULL,
	`total_amount` integer NOT NULL,
	`reason` text NOT NULL,
	`status` text DEFAULT 'Issued' NOT NULL,
	`issued_at` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_adjustment_notes_note_number_unique` ON `tms_adjustment_notes` (`note_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_adjustment_notes_invoice` ON `tms_adjustment_notes` (`invoice_id`,`note_type`);--> statement-breakpoint
CREATE TABLE `tms_alert_actions` (
	`id` text PRIMARY KEY NOT NULL,
	`alert_id` text NOT NULL,
	`action` text NOT NULL,
	`actor` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`escalation_level` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_alert_actions_alert_time` ON `tms_alert_actions` (`alert_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `tms_branch_hierarchy` (
	`branch_id` text PRIMARY KEY NOT NULL,
	`parent_branch_id` text DEFAULT '' NOT NULL,
	`branch_level` text DEFAULT 'Branch' NOT NULL,
	`region` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_branch_hierarchy_parent` ON `tms_branch_hierarchy` (`parent_branch_id`,`region`);--> statement-breakpoint
CREATE TABLE `tms_cost_centres` (
	`id` text PRIMARY KEY NOT NULL,
	`branch_id` text NOT NULL,
	`parent_id` text DEFAULT '' NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`department` text NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_cost_centres_code_unique` ON `tms_cost_centres` (`code`);--> statement-breakpoint
CREATE INDEX `idx_tms_cost_centres_branch_department` ON `tms_cost_centres` (`branch_id`,`department`);--> statement-breakpoint
CREATE TABLE `tms_driver_ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`driver_id` text NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`entry_type` text NOT NULL,
	`debit` integer DEFAULT 0 NOT NULL,
	`credit` integer DEFAULT 0 NOT NULL,
	`reference` text NOT NULL,
	`entry_date` text NOT NULL,
	`status` text DEFAULT 'Posted' NOT NULL,
	`created_by` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_driver_ledger_driver_date` ON `tms_driver_ledger` (`driver_id`,`entry_date`);--> statement-breakpoint
CREATE TABLE `tms_driver_profiles` (
	`driver_id` text PRIMARY KEY NOT NULL,
	`beneficiary_name` text DEFAULT '' NOT NULL,
	`bank_name` text DEFAULT '' NOT NULL,
	`account_last4` text DEFAULT '' NOT NULL,
	`ifsc` text DEFAULT '' NOT NULL,
	`bank_verification_ref` text DEFAULT '' NOT NULL,
	`pan` text DEFAULT '' NOT NULL,
	`aadhaar_last4` text DEFAULT '' NOT NULL,
	`licence_verified_at` text DEFAULT '' NOT NULL,
	`emergency_contact` text DEFAULT '' NOT NULL,
	`blacklist_reason` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tms_driver_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`driver_id` text NOT NULL,
	`trip_id` text NOT NULL,
	`task_type` text NOT NULL,
	`instructions` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Pending' NOT NULL,
	`due_at` text NOT NULL,
	`response` text DEFAULT '' NOT NULL,
	`completed_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_driver_tasks_driver_status` ON `tms_driver_tasks` (`driver_id`,`status`,`due_at`);--> statement-breakpoint
CREATE TABLE `tms_fastag_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`plaza_name` text NOT NULL,
	`amount` integer NOT NULL,
	`transaction_at` text NOT NULL,
	`provider_reference` text NOT NULL,
	`reconciliation_status` text DEFAULT 'Unmatched' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_fastag_entries_provider_reference_unique` ON `tms_fastag_entries` (`provider_reference`);--> statement-breakpoint
CREATE INDEX `idx_tms_fastag_entries_vehicle_date` ON `tms_fastag_entries` (`vehicle_id`,`transaction_at`);--> statement-breakpoint
CREATE INDEX `idx_tms_fastag_entries_reconciliation` ON `tms_fastag_entries` (`reconciliation_status`);--> statement-breakpoint
CREATE TABLE `tms_finance_invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`invoice_number` text NOT NULL,
	`invoice_type` text NOT NULL,
	`branch_id` text NOT NULL,
	`party_type` text NOT NULL,
	`party_id` text NOT NULL,
	`invoice_date` text NOT NULL,
	`due_date` text NOT NULL,
	`place_of_supply` text NOT NULL,
	`gst_mode` text DEFAULT 'FCM' NOT NULL,
	`gst_rate` integer DEFAULT 12 NOT NULL,
	`taxable_amount` integer NOT NULL,
	`cgst_amount` integer DEFAULT 0 NOT NULL,
	`sgst_amount` integer DEFAULT 0 NOT NULL,
	`igst_amount` integer DEFAULT 0 NOT NULL,
	`rcm_amount` integer DEFAULT 0 NOT NULL,
	`tds_expected` integer DEFAULT 0 NOT NULL,
	`round_off` integer DEFAULT 0 NOT NULL,
	`total_amount` integer NOT NULL,
	`allocated_amount` integer DEFAULT 0 NOT NULL,
	`balance_amount` integer NOT NULL,
	`status` text DEFAULT 'Issued' NOT NULL,
	`irn` text DEFAULT '' NOT NULL,
	`ack_number` text DEFAULT '' NOT NULL,
	`qr_payload` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_finance_invoices_invoice_number_unique` ON `tms_finance_invoices` (`invoice_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_finance_invoices_party_due` ON `tms_finance_invoices` (`party_type`,`party_id`,`status`,`due_date`);--> statement-breakpoint
CREATE INDEX `idx_tms_finance_invoices_branch_date` ON `tms_finance_invoices` (`branch_id`,`invoice_date`);--> statement-breakpoint
CREATE TABLE `tms_fuel_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`trip_id` text NOT NULL,
	`litres` integer NOT NULL,
	`amount` integer NOT NULL,
	`odometer_km` integer NOT NULL,
	`previous_odometer_km` integer DEFAULT 0 NOT NULL,
	`distance_km` integer DEFAULT 0 NOT NULL,
	`mileage_kmpl_x100` integer DEFAULT 0 NOT NULL,
	`vendor_name` text NOT NULL,
	`bill_number` text DEFAULT '' NOT NULL,
	`filled_at` text NOT NULL,
	`created_by` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_fuel_entries_vehicle_date` ON `tms_fuel_entries` (`vehicle_id`,`filled_at`);--> statement-breakpoint
CREATE INDEX `idx_tms_fuel_entries_trip` ON `tms_fuel_entries` (`trip_id`);--> statement-breakpoint
CREATE TABLE `tms_invoice_trips` (
	`invoice_id` text NOT NULL,
	`trip_id` text NOT NULL,
	`freight_amount` integer NOT NULL,
	`detention_amount` integer DEFAULT 0 NOT NULL,
	`supplementary_amount` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_tms_invoice_trips_invoice_trip` ON `tms_invoice_trips` (`invoice_id`,`trip_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_invoice_trips_trip` ON `tms_invoice_trips` (`trip_id`);--> statement-breakpoint
CREATE TABLE `tms_maintenance_records` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`record_type` text NOT NULL,
	`description` text NOT NULL,
	`odometer_km` integer DEFAULT 0 NOT NULL,
	`amount` integer NOT NULL,
	`vendor_name` text NOT NULL,
	`performed_at` text NOT NULL,
	`next_due_date` text DEFAULT '' NOT NULL,
	`next_due_km` integer DEFAULT 0 NOT NULL,
	`tyre_serial` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Completed' NOT NULL,
	`created_by` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_maintenance_vehicle_date` ON `tms_maintenance_records` (`vehicle_id`,`performed_at`);--> statement-breakpoint
CREATE INDEX `idx_tms_maintenance_due` ON `tms_maintenance_records` (`next_due_date`,`status`);--> statement-breakpoint
CREATE TABLE `tms_payment_allocations` (
	`id` text PRIMARY KEY NOT NULL,
	`voucher_id` text NOT NULL,
	`invoice_id` text NOT NULL,
	`amount` integer NOT NULL,
	`tds_amount` integer DEFAULT 0 NOT NULL,
	`allocated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`allocated_by` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_payment_allocations_voucher` ON `tms_payment_allocations` (`voucher_id`);--> statement-breakpoint
CREATE INDEX `idx_tms_payment_allocations_invoice` ON `tms_payment_allocations` (`invoice_id`);--> statement-breakpoint
CREATE TABLE `tms_portal_accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`account_type` text NOT NULL,
	`party_id` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'Invited' NOT NULL,
	`last_login_at` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_portal_accounts_email_unique` ON `tms_portal_accounts` (`email`);--> statement-breakpoint
CREATE INDEX `idx_tms_portal_accounts_party` ON `tms_portal_accounts` (`account_type`,`party_id`);--> statement-breakpoint
CREATE TABLE `tms_public_tracking_links` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_public_tracking_links_token_hash_unique` ON `tms_public_tracking_links` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_tms_public_tracking_links_trip_status` ON `tms_public_tracking_links` (`trip_id`,`status`);--> statement-breakpoint
CREATE TABLE `tms_rate_cards` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`branch_id` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`base_freight` integer NOT NULL,
	`detention_free_hours` integer DEFAULT 12 NOT NULL,
	`detention_per_hour` integer DEFAULT 0 NOT NULL,
	`loading_charge` integer DEFAULT 0 NOT NULL,
	`unloading_charge` integer DEFAULT 0 NOT NULL,
	`fuel_escalation_pct` integer DEFAULT 0 NOT NULL,
	`effective_from` text NOT NULL,
	`effective_to` text NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_rate_cards_client_lane` ON `tms_rate_cards` (`client_id`,`origin`,`destination`,`vehicle_type`,`status`);--> statement-breakpoint
CREATE TABLE `tms_report_schedules` (
	`id` text PRIMARY KEY NOT NULL,
	`report_type` text NOT NULL,
	`branch_id` text DEFAULT '' NOT NULL,
	`recipients` text NOT NULL,
	`frequency` text NOT NULL,
	`next_run_at` text NOT NULL,
	`format` text DEFAULT 'Excel' NOT NULL,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_report_schedules_next_run` ON `tms_report_schedules` (`status`,`next_run_at`);--> statement-breakpoint
CREATE TABLE `tms_role_permissions` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`module` text NOT NULL,
	`can_view` integer DEFAULT true NOT NULL,
	`can_create` integer DEFAULT false NOT NULL,
	`can_approve` integer DEFAULT false NOT NULL,
	`can_export` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_tms_role_permissions_role_module` ON `tms_role_permissions` (`role`,`module`);--> statement-breakpoint
CREATE TABLE `tms_tracking_rules` (
	`trip_id` text PRIMARY KEY NOT NULL,
	`origin_lat` text NOT NULL,
	`origin_lng` text NOT NULL,
	`destination_lat` text NOT NULL,
	`destination_lng` text NOT NULL,
	`geofence_radius_m` integer DEFAULT 1000 NOT NULL,
	`speed_limit_kph` integer DEFAULT 80 NOT NULL,
	`stoppage_minutes` integer DEFAULT 60 NOT NULL,
	`route_deviation_km` integer DEFAULT 5 NOT NULL,
	`night_start_hour` integer DEFAULT 22 NOT NULL,
	`night_end_hour` integer DEFAULT 5 NOT NULL,
	`client_notifications` integer DEFAULT true NOT NULL,
	`sim_consent` integer DEFAULT false NOT NULL,
	`provider` text DEFAULT 'Manual' NOT NULL,
	`provider_vehicle_id` text DEFAULT '' NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tms_trip_drivers` (
	`trip_id` text PRIMARY KEY NOT NULL,
	`driver_id` text NOT NULL,
	`assigned_at` text NOT NULL,
	`assigned_by` text NOT NULL,
	`status` text DEFAULT 'Assigned' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_trip_drivers_driver` ON `tms_trip_drivers` (`driver_id`,`assigned_at`);--> statement-breakpoint
CREATE TABLE `tms_vehicle_profiles` (
	`vehicle_id` text PRIMARY KEY NOT NULL,
	`ownership_class` text DEFAULT 'Market' NOT NULL,
	`acquisition_date` text DEFAULT '' NOT NULL,
	`purchase_value` integer DEFAULT 0 NOT NULL,
	`monthly_fixed_cost` integer DEFAULT 0 NOT NULL,
	`blacklist_reason` text DEFAULT '' NOT NULL,
	`last_service_at` text DEFAULT '' NOT NULL,
	`next_service_km` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tms_vehicle_profiles_class` ON `tms_vehicle_profiles` (`ownership_class`);--> statement-breakpoint
CREATE TABLE `tms_vouchers` (
	`id` text PRIMARY KEY NOT NULL,
	`voucher_number` text NOT NULL,
	`voucher_type` text NOT NULL,
	`branch_id` text NOT NULL,
	`cost_centre_id` text DEFAULT '' NOT NULL,
	`party_type` text NOT NULL,
	`party_id` text NOT NULL,
	`trip_id` text DEFAULT '' NOT NULL,
	`amount` integer NOT NULL,
	`tds_amount` integer DEFAULT 0 NOT NULL,
	`payment_mode` text NOT NULL,
	`account_name` text NOT NULL,
	`reference` text DEFAULT '' NOT NULL,
	`voucher_date` text NOT NULL,
	`status` text DEFAULT 'Pending approval' NOT NULL,
	`maker_email` text NOT NULL,
	`checker_email` text DEFAULT '' NOT NULL,
	`narration` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tms_vouchers_voucher_number_unique` ON `tms_vouchers` (`voucher_number`);--> statement-breakpoint
CREATE INDEX `idx_tms_vouchers_party_date` ON `tms_vouchers` (`party_type`,`party_id`,`voucher_date`);--> statement-breakpoint
CREATE INDEX `idx_tms_vouchers_status_branch` ON `tms_vouchers` (`status`,`branch_id`);