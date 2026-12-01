import { LocalObjectStorageAdapter } from "@/lib/storage/local-adapter";
import type { ObjectStorageAdapter } from "@/lib/storage/types";
import { getStorageEnv } from "@/lib/env";
import { AppError } from "@/lib/security/errors";

let cached: ObjectStorageAdapter | null = null;

export function getObjectStorage(): ObjectStorageAdapter {
  if (cached) {
    return cached;
  }
  const env = getStorageEnv();
  if (env.BIDDING_STORAGE_DRIVER === "s3") {
    throw new AppError(
      "S3 storage driver is not configured in this environment. Use local driver or configure S3 credentials.",
      { statusCode: 503, code: "STORAGE_NOT_CONFIGURED", expose: true },
    );
  }
  if (
    process.env.NODE_ENV === "production" &&
    process.env.BIDDING_ALLOW_LOCAL_KYC_STORAGE !== "true"
  ) {
    throw new AppError(
      "Document storage is not configured for this environment. Set BIDDING_ALLOW_LOCAL_KYC_STORAGE=true for local production runs, or configure BIDDING_STORAGE_DRIVER=s3.",
      { statusCode: 503, code: "STORAGE_NOT_CONFIGURED", expose: true },
    );
  }
  cached = new LocalObjectStorageAdapter();
  return cached;
}

export function buildKycStorageKey(input: {
  companyId: string;
  documentType: string;
  originalFileName: string;
}): string {
  const safeName = input.originalFileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `kyc/${input.companyId}/${input.documentType}/${Date.now()}-${safeName}`;
}
