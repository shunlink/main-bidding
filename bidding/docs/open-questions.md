# Open product and integration questions

1. **TMS handoff API** — What is the verified endpoint, payload, and authentication method for creating an indent from an accepted bid? The adapter in `src/lib/integration/tms-adapter.ts` is a proposed contract only.
2. **Company identity** — Should bidding companies map to existing TMS client/vendor masters via an external reference field (not yet modeled)?
3. **Platform operator role** — Which internal ShunLink staff receive `PLATFORM_OPERATOR`, and how is it provisioned in production (manual vs SSO)?
4. **KYC storage** — Phase 2 ships a local filesystem adapter (`BIDDING_STORAGE_DRIVER=local`). S3-compatible production adapter and virus scanning remain undefined.
5. **Single-truck vs multi-truck** — Phase 1 schema includes `singleTruck`; rules for partial awards and multi-vehicle requirements need confirmation.
6. **Client budget visibility** — When optional client budget is provided, may vendors see derived hints (currently hidden)?
7. **Negotiation timeouts** — Auto-close rules for stale requirements and offers are not specified.
8. **Notification channels** — OTP email (SMTP) and SMS (Twilio) adapters exist for verification/password reset. Bid event notifications remain deferred.
9. **Pricing policy governance** — Who may create new `PricingPolicyVersion` rows, and is approval required before publish?
10. **Audit retention** — Compliance retention period for `AuditEvent` and KYC metadata.
11. **Counteroffer rounding** — When client counteroffer divides to a repeating decimal vendor price, is vendor-side rounding allowed on display while storing exact policy-derived pair?
12. **Shared PostgreSQL host** — If CMS and bidding share a server, confirm separate database names, credentials, and backup policies.
