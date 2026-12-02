/** Human-readable labels for KYC document types (onboarding + profile). */
export const KYC_DOCUMENT_LABELS: Record<string, string> = {
  PAN: "PAN card",
  GST_CERTIFICATE: "GST certificate",
  BANK_PROOF: "Bank proof",
  INCORPORATION: "Incorporation certificate",
  OTHER: "Other",
};

export function labelForKycDocumentType(documentType: string): string {
  return KYC_DOCUMENT_LABELS[documentType] ?? documentType.replace(/_/g, " ");
}