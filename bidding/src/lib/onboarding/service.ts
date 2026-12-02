import type { KycDocumentType, OnboardingKind } from "@prisma/client";
import { z } from "zod";

import { parseCompanyProfileForKind, validateVendorBankDetailsOnCompany } from "@/lib/onboarding/validation";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { mustVerifyEmail } from "@/lib/authorization/email-verification-policy";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import {
  getOnboardingApplication,
  isEditableOnboardingStatus,
} from "@/lib/authorization/onboarding";
import { isValidGstin, normalizeGstin, normalizePan } from "@/lib/validation/india";
import {
  KYC_MAX_BYTES,
  requiredKycDocumentTypes,
  resolveKycMimeType,
} from "@/lib/onboarding/policy";
import { buildKycStorageKey, getObjectStorage } from "@/lib/storage";
import {
  enqueueOnboardingSubmittedSync,
  flushPendingTmsOutbox,
} from "@/lib/integration/outbox-processor";
import { getTmsIntegrationConfig } from "@/lib/env";

function companyProfileFromRow(company: {
  legalName: string;
  tradeName: string | null;
  pan: string | null;
  gstin: string | null;
  isGstRegistered: boolean;
  contactEmail: string | null;
  contactPhone: string | null;
  registeredAddress: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  bankAccountHolder: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankIfsc: string | null;
  bankBranch: string | null;
  bankUpiId: string | null;
}) {
  return {
    legalName: company.legalName,
    tradeName: company.tradeName ?? "",
    pan: company.pan ?? "",
    isGstRegistered: company.isGstRegistered,
    gstin: company.gstin ?? "",
    contactEmail: company.contactEmail ?? "",
    contactPhone: company.contactPhone ?? "",
    registeredAddress: company.registeredAddress ?? "",
    city: company.city ?? "",
    state: company.state ?? "",
    pincode: company.pincode ?? "",
    bankAccountHolder: company.bankAccountHolder ?? "",
    bankName: company.bankName ?? "",
    bankAccountNumber: company.bankAccountNumber ?? "",
    bankIfsc: company.bankIfsc ?? "",
    bankBranch: company.bankBranch ?? "",
    bankUpiId: company.bankUpiId ?? "",
  };
}

export async function getOnboardingStatusForUser(userId: string) {
  const memberships = await prisma.platformMembership.findMany({
    where: { userId, isActive: true },
    include: {
      company: {
        include: {
          onboardingApplications: true,
          kycDocuments: {
            select: {
              id: true,
              documentType: true,
              originalFileName: true,
              createdAt: true,
            },
          },
          vehicles: { select: { id: true, registration: true } },
          drivers: { select: { id: true, fullName: true } },
        },
      },
    },
  });

  return memberships.map((membership) => {
    const application = membership.company.onboardingApplications.find(
      (row) => row.kind === membership.kind,
    );
    return {
      membershipId: membership.id,
      companyId: membership.companyId,
      kind: membership.kind,
      companyStatus: membership.company.status,
      application: application
        ? {
            id: application.id,
            status: application.status,
            adminMessage: application.adminMessage,
            rejectionReason: application.rejectionReason,
            submittedAt: application.submittedAt,
            reviewedAt: application.reviewedAt,
            version: application.version,
          }
        : null,
      documents: membership.company.kycDocuments,
      vehicles: membership.company.vehicles,
      drivers: membership.company.drivers,
      profile: companyProfileFromRow(membership.company),
    };
  });
}

export async function updateOnboardingDraft(input: {
  userId: string;
  companyId: string;
  kind: OnboardingKind;
  profile: unknown;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: input.kind,
    minRole: "COMPANY_ADMIN",
  });

  const application = await getOnboardingApplication({
    companyId: input.companyId,
    kind: input.kind,
  });
  if (!application || !isEditableOnboardingStatus(application.status)) {
    throw new AppError("This application cannot be edited.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }

  const parsed = parseCompanyProfileForKind(input.kind, input.profile);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid company details.";
    throw new AppError(message, {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  const profile = parsed.data;
  if (!profile.gstin || !isValidGstin(profile.gstin)) {
    throw new AppError("Valid GSTIN is required.", {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  await prisma.company.update({
    where: { id: input.companyId },
    data: {
      legalName: profile.legalName,
      tradeName: profile.tradeName,
      pan: normalizePan(profile.pan),
      isGstRegistered: true,
      gstin: normalizeGstin(profile.gstin),
      contactEmail: profile.contactEmail,
      contactPhone: profile.contactPhone,
      registeredAddress: profile.registeredAddress,
      city: profile.city,
      state: profile.state,
      pincode: profile.pincode,
      bankAccountHolder: profile.bankAccountHolder ?? null,
      bankName: profile.bankName ?? null,
      bankAccountNumber: profile.bankAccountNumber ?? null,
      bankIfsc: profile.bankIfsc ?? null,
      bankBranch: profile.bankBranch ?? null,
      bankUpiId: profile.bankUpiId ?? null,
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "OnboardingApplication",
    entityId: application.id,
    action: "DRAFT_UPDATED",
  });

  return { ok: true };
}

export async function uploadKycDocument(input: {
  userId: string;
  companyId: string;
  documentType: KycDocumentType;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  buffer: Buffer;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    minRole: "COMPANY_ADMIN",
  });

  const mimeType = resolveKycMimeType(input.mimeType, input.fileName);

  if (input.sizeBytes > KYC_MAX_BYTES) {
    throw new AppError("File exceeds maximum size (5 MB).", {
      statusCode: 400,
      code: "FILE_TOO_LARGE",
      expose: true,
    });
  }

  const allowedMime =
    mimeType === "application/pdf" ||
    mimeType === "image/jpeg" ||
    mimeType === "image/png";
  if (!allowedMime) {
    throw new AppError("Unsupported file type. Use PDF, JPG, or PNG.", {
      statusCode: 400,
      code: "INVALID_FILE_TYPE",
      expose: true,
    });
  }

  const storageKey = buildKycStorageKey({
    companyId: input.companyId,
    documentType: input.documentType,
    originalFileName: input.fileName,
  });

  const storage = getObjectStorage();
  await storage.putObject({
    key: storageKey,
    body: input.buffer,
    contentType: mimeType,
  });

  const document = await prisma.kycDocument.create({
    data: {
      companyId: input.companyId,
      documentType: input.documentType,
      storageKey,
      originalFileName: input.fileName,
      mimeType,
      sizeBytes: input.sizeBytes,
      uploadedByUserId: input.userId,
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "KycDocument",
    entityId: document.id,
    action: "UPLOADED",
    metadata: { documentType: input.documentType },
  });

  return { documentId: document.id };
}

const vehicleSchema = z.object({
  registration: z.string().trim().min(4).max(20),
  vehicleType: z.string().trim().max(80).optional(),
});

const driverSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(15).optional(),
  licenseNo: z.string().trim().max(40).optional(),
});

export async function upsertVendorFleet(input: {
  userId: string;
  companyId: string;
  vehicles: unknown[];
  drivers: unknown[];
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
    minRole: "COMPANY_ADMIN",
  });

  const vehicles = z.array(vehicleSchema).max(50).parse(input.vehicles);
  const drivers = z.array(driverSchema).max(50).parse(input.drivers);

  await prisma.$transaction(async (tx) => {
    await tx.vehicle.deleteMany({ where: { companyId: input.companyId } });
    await tx.driver.deleteMany({ where: { companyId: input.companyId } });
    if (vehicles.length) {
      await tx.vehicle.createMany({
        data: vehicles.map((row) => ({
          companyId: input.companyId,
          registration: row.registration.toUpperCase(),
          vehicleType: row.vehicleType,
        })),
      });
    }
    if (drivers.length) {
      await tx.driver.createMany({
        data: drivers.map((row) => ({
          companyId: input.companyId,
          fullName: row.fullName,
          phone: row.phone,
          licenseNo: row.licenseNo,
        })),
      });
    }
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Company",
    entityId: input.companyId,
    action: "VENDOR_FLEET_UPDATED",
    metadata: { vehicles: vehicles.length, drivers: drivers.length },
  });

  return { ok: true };
}

export async function submitOnboardingApplication(input: {
  userId: string;
  companyId: string;
  kind: OnboardingKind;
  skipEmailVerificationBypass?: boolean;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: input.kind,
    minRole: "COMPANY_ADMIN",
  });

  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  if (
    mustVerifyEmail(
      Boolean(user?.emailVerified),
      input.skipEmailVerificationBypass ?? false,
    )
  ) {
    throw new AppError("Verify your email before submitting.", {
      statusCode: 403,
      code: "CONTACT_NOT_VERIFIED",
      expose: true,
    });
  }

  const application = await getOnboardingApplication({
    companyId: input.companyId,
    kind: input.kind,
  });
  if (!application || !isEditableOnboardingStatus(application.status)) {
    throw new AppError("This application cannot be submitted.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }

  const company = await prisma.company.findUniqueOrThrow({
    where: { id: input.companyId },
    include: {
      kycDocuments: true,
      vehicles: true,
      drivers: true,
    },
  });

  const requiredDocs = requiredKycDocumentTypes(input.kind);
  const uploaded = new Set(company.kycDocuments.map((d) => d.documentType));
  for (const docType of requiredDocs) {
    if (!uploaded.has(docType)) {
      throw new AppError(`Missing required document: ${docType}`, {
        statusCode: 400,
        code: "MISSING_KYC",
        expose: true,
      });
    }
  }

  if (input.kind === "VENDOR") {
    const bankValidation = validateVendorBankDetailsOnCompany(company);
    if (!bankValidation.success) {
      const message =
        bankValidation.error.issues[0]?.message ??
        "Complete bank details before submitting.";
      throw new AppError(message, {
        statusCode: 400,
        code: "MISSING_BANK_DETAILS",
        expose: true,
      });
    }

    if (company.vehicles.length === 0 || company.drivers.length === 0) {
      throw new AppError(
        "Add at least one vehicle and one driver before submitting.",
        {
          statusCode: 400,
          code: "MISSING_FLEET",
          expose: true,
        },
      );
    }
  }

  const snapshot = {
    company: {
      legalName: company.legalName,
      tradeName: company.tradeName,
      pan: company.pan,
      gstin: company.gstin,
      isGstRegistered: company.isGstRegistered,
      contactEmail: company.contactEmail,
      contactPhone: company.contactPhone,
      registeredAddress: company.registeredAddress,
      city: company.city,
      state: company.state,
      pincode: company.pincode,
      bankAccountHolder: company.bankAccountHolder,
      bankName: company.bankName,
      bankAccountNumber: company.bankAccountNumber,
      bankIfsc: company.bankIfsc,
      bankBranch: company.bankBranch,
      bankUpiId: company.bankUpiId,
    },
    documents: company.kycDocuments.map((d) => ({
      id: d.id,
      documentType: d.documentType,
      originalFileName: d.originalFileName,
      mimeType: d.mimeType,
      sizeBytes: d.sizeBytes,
    })),
    vehicles: company.vehicles,
    drivers: company.drivers,
    submittedByUserId: input.userId,
    version: application.version + 1,
  };

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.onboardingApplication.updateMany({
      where: {
        id: application.id,
        status: application.status,
      },
      data: {
        status: "SUBMITTED",
        submittedAt: new Date(),
        version: { increment: 1 },
        snapshot,
        rejectionReason: null,
        adminMessage: null,
      },
    });
    if (row.count !== 1) {
      throw new AppError("Application status changed. Refresh and try again.", {
        statusCode: 409,
        code: "CONFLICT",
        expose: true,
      });
    }
    const fresh = await tx.onboardingApplication.findUniqueOrThrow({
      where: { id: application.id },
    });
    await tx.onboardingDecision.create({
      data: {
        applicationId: application.id,
        decision: "SUBMITTED",
        previousStatus: application.status,
        newStatus: "SUBMITTED",
        actorUserId: input.userId,
      },
    });
    return fresh;
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "OnboardingApplication",
    entityId: application.id,
    action: "SUBMITTED",
    metadata: { version: updated.version },
  });

  if (getTmsIntegrationConfig()) {
    await enqueueOnboardingSubmittedSync({
      applicationId: application.id,
      companyId: input.companyId,
    });
    await flushPendingTmsOutbox();
  }

  return { applicationId: application.id, status: updated.status };
}
