import type { Company, KycDocument, OnboardingApplication } from "@prisma/client";

import { getTmsIntegrationConfig, withBasePath } from "@/lib/env";

import type { OnboardingApprovedBody } from "./tms-schemas";

const KYC_TYPE_TO_TMS: Record<string, string> = {
  PAN: "PAN",
  GST_CERTIFICATE: "GST_CERT",
  BANK_PROOF: "BANK_PROOF",
  INCORPORATION: "INCORPORATION",
  OTHER: "OTHER",
};

function integrationDocumentUrl(documentId: string): string {
  const config = getTmsIntegrationConfig();
  const origin = config?.publicOrigin ?? "http://localhost:3001/bidding";
  const path = withBasePath(`/api/internal/integration/documents/${documentId}`);
  return `${origin.replace(/\/$/, "")}${path}`;
}

export function buildOnboardingApprovedBody(input: {
  application: OnboardingApplication;
  company: Company;
  kycDocuments: KycDocument[];
  actor?: { tmsUserId?: string | null; email?: string | null };
  status?: "SUBMITTED" | "APPROVED";
}): OnboardingApprovedBody {
  const syncStatus = input.status ?? "APPROVED";
  const partyType = input.application.kind === "CLIENT" ? "CLIENT" : "VENDOR";
  const snapshotJson = input.application.snapshot as {
    company?: {
      legalName?: string;
      tradeName?: string;
      pan?: string;
      gstin?: string;
      contactEmail?: string;
      contactPhone?: string;
      registeredAddress?: string;
      city?: string;
      state?: string;
      pincode?: string;
      bankAccountHolder?: string;
      bankName?: string;
      bankAccountNumber?: string;
      bankIfsc?: string;
      bankBranch?: string;
      bankUpiId?: string;
    };
  } | null;

  const companySnap = snapshotJson?.company;

  return {
    idempotencyKey: `onboarding:${input.application.id}:${syncStatus}`,
    partyType,
    biddingCompanyId: input.company.id,
    biddingApplicationId: input.application.id,
    status: syncStatus,
    submittedAt: input.application.submittedAt?.toISOString() ?? null,
    approvedAt:
      syncStatus === "APPROVED"
        ? (input.application.reviewedAt?.toISOString() ?? new Date().toISOString())
        : null,
    snapshot: {
      legalName: companySnap?.legalName ?? input.company.legalName,
      tradeName: companySnap?.tradeName ?? input.company.tradeName,
      gstin: companySnap?.gstin ?? input.company.gstin,
      pan: companySnap?.pan ?? input.company.pan,
      email: companySnap?.contactEmail ?? input.company.contactEmail,
      phone: companySnap?.contactPhone ?? input.company.contactPhone,
      registeredAddress: {
        line1: companySnap?.registeredAddress ?? input.company.registeredAddress,
        city: companySnap?.city ?? input.company.city,
        state: companySnap?.state ?? input.company.state,
        pincode: companySnap?.pincode ?? input.company.pincode,
        country: "IN",
      },
      bank: {
        accountHolder:
          companySnap?.bankAccountHolder ?? input.company.bankAccountHolder,
        bankName: companySnap?.bankName ?? input.company.bankName,
        accountNumber:
          companySnap?.bankAccountNumber ?? input.company.bankAccountNumber,
        ifsc: companySnap?.bankIfsc ?? input.company.bankIfsc,
        branch: companySnap?.bankBranch ?? input.company.bankBranch,
        upiId: companySnap?.bankUpiId ?? input.company.bankUpiId,
      },
      documents: input.kycDocuments.map((doc) => ({
        documentType: KYC_TYPE_TO_TMS[doc.documentType] ?? doc.documentType,
        fileName: doc.originalFileName,
        downloadUrl: integrationDocumentUrl(doc.id),
        mimeType: doc.mimeType,
      })),
      vendorType: partyType === "VENDOR" ? "FLEET_OWNER" : null,
    },
    actor: input.actor
      ? {
          tmsUserId: input.actor.tmsUserId ?? null,
          email: input.actor.email ?? null,
        }
      : null,
    remarks: "Bidding",
  };
}
