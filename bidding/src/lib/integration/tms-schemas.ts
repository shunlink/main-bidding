import { z } from "zod";

/** Minimal copies aligned with TMS `src/lib/integration/bidding/schemas.ts`. */

const addressSchema = z.object({
  line1: z.string().optional().nullable(),
  line2: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  pincode: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
});

const bankSchema = z
  .object({
    accountHolder: z.string().optional().nullable(),
    bankName: z.string().optional().nullable(),
    accountNumber: z.string().optional().nullable(),
    ifsc: z.string().optional().nullable(),
    branch: z.string().optional().nullable(),
    upiId: z.string().optional().nullable(),
  })
  .optional()
  .nullable();

const onboardingDocumentSchema = z.object({
  documentType: z.string(),
  fileName: z.string(),
  downloadUrl: z.string().url(),
  mimeType: z.string().optional().nullable(),
});

export const onboardingSyncStatusSchema = z.enum(["SUBMITTED", "APPROVED"]);

export const onboardingApprovedBodySchema = z.object({
  idempotencyKey: z.string().min(1),
  partyType: z.enum(["CLIENT", "VENDOR"]),
  biddingCompanyId: z.string().min(1),
  biddingApplicationId: z.string().min(1),
  status: onboardingSyncStatusSchema.optional(),
  submittedAt: z.string().optional().nullable(),
  approvedAt: z.string().optional().nullable(),
  snapshot: z.object({
    legalName: z.string().optional().nullable(),
    tradeName: z.string().optional().nullable(),
    gstin: z.string().optional().nullable(),
    pan: z.string().optional().nullable(),
    cin: z.string().optional().nullable(),
    msme: z.string().optional().nullable(),
    contactName: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    email: z.string().optional().nullable(),
    whatsapp: z.string().optional().nullable(),
    registeredAddress: addressSchema.optional().nullable(),
    bank: bankSchema,
    documents: z.array(onboardingDocumentSchema).optional().default([]),
    vendorType: z.enum(["FLEET_OWNER", "BROKER"]).optional().nullable(),
  }),
  actor: z
    .object({
      tmsUserId: z.string().optional().nullable(),
      email: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  remarks: z.string().optional().nullable(),
});

export type OnboardingApprovedBody = z.infer<typeof onboardingApprovedBodySchema>;

export const onboardingApprovedResponseSchema = z.object({
  tmsPartyId: z.string().optional(),
  partyType: z.enum(["CLIENT", "VENDOR"]).optional(),
  biddingCompanyId: z.string().optional(),
  created: z.boolean().optional(),
  onboardingCaseId: z.string().nullish(),
});

export const tmsOnboardingDecisionBodySchema = z.object({
  biddingApplicationId: z.string().min(1),
  status: z.enum(["APPROVED", "REJECTED"]),
  remarks: z.string().optional().nullable(),
});

export type TmsOnboardingDecisionBody = z.infer<
  typeof tmsOnboardingDecisionBodySchema
>;

export type OnboardingApprovedResponse = z.infer<
  typeof onboardingApprovedResponseSchema
>;

const lanePointSchema = z.object({
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  pincode: z.string().optional().nullable(),
  addressLine1: z.string().optional().nullable(),
  partyName: z.string().optional().nullable(),
  contactName: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  gstin: z.string().optional().nullable(),
});

export const awardHandoffBodySchema = z.object({
  idempotencyKey: z.string().min(1),
  loadRequirementId: z.string().min(1),
  bidId: z.string().min(1),
  bidAcceptanceId: z.string().optional().nullable(),
  clientBiddingCompanyId: z.string().min(1),
  vendorBiddingCompanyId: z.string().min(1),
  clientPriceInr: z.number().positive(),
  vendorPriceInr: z.number().positive(),
  lane: z.object({
    from: lanePointSchema,
    to: lanePointSchema,
  }),
  cargo: z.object({
    materialDescription: z.string().optional().nullable(),
    vehicleTypeCode: z.string().default("TRUCK_17FT"),
    bodyTypeCode: z.string().optional().nullable(),
    weightValue: z.number().optional().nullable(),
    weightUnit: z.string().optional().default("MT"),
    packageCount: z.number().int().optional().nullable(),
    reportingAt: z.string().optional().nullable(),
    cargoTypeCode: z.string().optional().default("GENERAL"),
  }),
  placement: z
    .object({
      vehicleRegistration: z.string().optional().nullable(),
      driver: z
        .object({
          name: z.string().optional().nullable(),
          phone: z.string().optional().nullable(),
          dlNumber: z.string().optional().nullable(),
        })
        .optional()
        .nullable(),
    })
    .optional()
    .default({ vehicleRegistration: null, driver: null }),
  externalRefs: z.record(z.string()).optional().nullable(),
  remarks: z.string().optional().nullable(),
});

export type AwardHandoffBody = z.infer<typeof awardHandoffBodySchema>;

export const awardHandoffResponseSchema = z.object({
  idempotencyKey: z.string().optional(),
  indentId: z.string(),
  indentNumber: z.string().optional().nullable(),
  tripId: z.string().optional().nullable(),
  tripNumber: z.string().optional().nullable(),
  created: z.boolean().optional(),
});

export type AwardHandoffResponse = z.infer<typeof awardHandoffResponseSchema>;

/** TMS `POST /api/integration/bidding/verify-credentials` success body. */
export const tmsVerifyCredentialsResponseSchema = z.object({
  success: z.literal(true),
  user: z.object({
    email: z.string().email(),
    name: z.string().optional().nullable(),
    passwordHash: z.string().min(1),
    phone: z.string().optional().nullable(),
    emailVerified: z.boolean().optional(),
    phoneVerified: z.boolean().optional(),
  }),
  company: z.object({
    kind: z.enum(["CLIENT", "VENDOR"]),
    legalName: z.string().min(1),
    tmsCompanyId: z.string().min(1),
    tradeName: z.string().optional().nullable(),
  }),
});

export type TmsVerifyCredentialsResponse = z.infer<
  typeof tmsVerifyCredentialsResponseSchema
>;
