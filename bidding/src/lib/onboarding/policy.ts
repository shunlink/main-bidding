import type { KycDocumentType, OnboardingKind } from "@prisma/client";

export const KYC_MAX_BYTES = 5 * 1024 * 1024;

export const ALLOWED_KYC_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
] as const;

/** Browsers on Windows often omit or misreport MIME types for KYC uploads. */
export function resolveKycMimeType(mimeType: string, fileName: string): string {
  const normalized = mimeType.trim().toLowerCase();
  if (
    normalized &&
    normalized !== "application/octet-stream" &&
    ALLOWED_KYC_MIME_TYPES.includes(
      normalized as (typeof ALLOWED_KYC_MIME_TYPES)[number],
    )
  ) {
    return normalized === "image/jpg" ? "image/jpeg" : normalized;
  }

  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
      return "application/pdf";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    default:
      return normalized || "application/octet-stream";
  }
}

export function requiredKycDocumentTypes(kind: OnboardingKind): KycDocumentType[] {
  const base: KycDocumentType[] = ["PAN", "GST_CERTIFICATE", "BANK_PROOF"];
  if (kind === "VENDOR") {
    base.push("INCORPORATION");
  }
  return base;
}
