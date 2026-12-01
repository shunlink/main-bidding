# Bidding platform onboarding policy (Phase 2)

## Contact verification

- Email and mobile must be verified with one-time codes before onboarding submission.
- Codes expire in 10 minutes, allow up to 5 attempts, and enforce a 60-second resend cooldown.

## Company profile

- Legal name, PAN, registered address, city, state, and PIN are required.
- GSTIN is required only when the company is GST registered.
- PAN and GSTIN are validated syntactically (format checks only).

## KYC documents (private storage)

| Document | Client | Vendor |
|----------|--------|--------|
| PAN | Required | Required |
| Bank proof | Required | Required |
| GST certificate | Required if GST registered | Required if GST registered |
| Incorporation / registration proof | Optional | Required |

Files must be PDF, JPEG, or PNG and at most 5 MB. Files are stored under opaque `storageKey` values and served only through authorized download routes.

## Vendor fleet

- At least one vehicle registration and one driver record are required before vendor submission.

## Approval

- Submission moves the application to `SUBMITTED` and freezes a JSON snapshot for reviewers.
- TMS administrators act through the internal bidding API; approval activates the bidding company (`Company.status = ACTIVE`) and does **not** grant TMS access.
