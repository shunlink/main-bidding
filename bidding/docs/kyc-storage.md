# KYC object storage

## Development (default)

- Driver: `BIDDING_STORAGE_DRIVER=local` (default).
- Files written under `BIDDING_STORAGE_LOCAL_PATH` or `.data/kyc/` — **not** exposed as static assets.
- Downloads only via authenticated routes:
  - Company members: `/api/onboarding/documents/:documentId/download`
  - TMS reviewers: `/api/internal/tms-admin/documents/:documentId/preview` (bearer + signed actor attestation).

## Production

- **Local storage is blocked** when `NODE_ENV=production` unless `BIDDING_ALLOW_LOCAL_KYC_STORAGE=true` (controlled deployments only).
- Production target: `BIDDING_STORAGE_DRIVER=s3` with private bucket, IAM-scoped credentials, and pre-signed URLs or streaming proxy (adapter not implemented — `getObjectStorage()` throws for `s3` today).

## Upload controls

- MIME whitelist and max size in `src/lib/onboarding/policy.ts`.
- Storage keys: `kyc/{companyId}/{documentType}/{timestamp}-{sanitizedFileName}`.
- Path traversal rejected in `local-adapter.ts`.

## Required production adapter (not implemented)

Implement `S3ObjectStorageAdapter` with:

- Server-side encryption (SSE-S3 or SSE-KMS).
- No public ACL; block public access at bucket level.
- `getObjectStream` for authorized proxy only.
- Optional virus scanning hook before `putObject`.
