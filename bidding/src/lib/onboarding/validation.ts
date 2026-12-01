import type { OnboardingKind } from "@prisma/client";
import { z } from "zod";

import {
  isValidGstin,
  isValidIfsc,
  isValidPan,
  normalizeGstin,
  normalizeIfsc,
} from "@/lib/validation/india";

function emptyToUndefined(val: unknown): unknown {
  if (val === null || val === undefined) {
    return undefined;
  }
  if (typeof val === "string" && val.trim() === "") {
    return undefined;
  }
  return val;
}

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max).optional(),
  );

const companyProfileBaseSchema = z.object({
  legalName: z.string().trim().min(2).max(200),
  tradeName: optionalTrimmedString(200),
  pan: z.string().refine(isValidPan, "Invalid PAN"),
  isGstRegistered: z.boolean().optional().default(true),
  gstin: z
    .string()
    .trim()
    .min(1, "GSTIN is required")
    .transform((value) => normalizeGstin(value))
    .refine((value) => isValidGstin(value), "Invalid GSTIN"),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(10).max(15),
  registeredAddress: z.string().trim().min(5).max(500),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().regex(/^\d{6}$/, "PIN must be 6 digits"),
});

const optionalBankFieldsSchema = z.object({
  bankAccountHolder: optionalTrimmedString(120),
  bankName: optionalTrimmedString(120),
  bankAccountNumber: optionalTrimmedString(18),
  bankIfsc: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .transform((value) => normalizeIfsc(value))
      .refine((value) => isValidIfsc(value), "Invalid IFSC code")
      .optional(),
  ),
  bankBranch: optionalTrimmedString(120),
  bankUpiId: optionalTrimmedString(120),
});

const vendorBankFieldsSchema = z.object({
  bankAccountHolder: z
    .string()
    .trim()
    .min(2, "Account holder name is required")
    .max(120),
  bankName: z.string().trim().min(2, "Bank name is required").max(120),
  bankAccountNumber: z
    .string()
    .trim()
    .min(8, "Account number is required")
    .max(18)
    .regex(/^\d+$/, "Account number must contain digits only"),
  bankIfsc: z
    .string()
    .trim()
    .transform((value) => normalizeIfsc(value))
    .refine((value) => isValidIfsc(value), "Invalid IFSC code"),
  bankBranch: optionalTrimmedString(120),
  bankUpiId: optionalTrimmedString(120),
});

export const clientCompanyProfileSchema = companyProfileBaseSchema.merge(
  optionalBankFieldsSchema,
);

export const vendorCompanyProfileSchema = companyProfileBaseSchema.merge(
  vendorBankFieldsSchema,
);

export type ClientCompanyProfile = z.infer<typeof clientCompanyProfileSchema>;
export type VendorCompanyProfile = z.infer<typeof vendorCompanyProfileSchema>;
export type CompanyProfileInput = ClientCompanyProfile | VendorCompanyProfile;

export function parseCompanyProfileForKind(
  kind: OnboardingKind,
  profile: unknown,
): z.SafeParseReturnType<unknown, CompanyProfileInput> {
  const schema =
    kind === "VENDOR" ? vendorCompanyProfileSchema : clientCompanyProfileSchema;
  return schema.safeParse(profile);
}

export function validateVendorBankDetailsOnCompany(company: {
  bankAccountHolder: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankIfsc: string | null;
}): z.SafeParseReturnType<unknown, z.infer<typeof vendorBankFieldsSchema>> {
  return vendorBankFieldsSchema.safeParse({
    bankAccountHolder: company.bankAccountHolder ?? "",
    bankName: company.bankName ?? "",
    bankAccountNumber: company.bankAccountNumber ?? "",
    bankIfsc: company.bankIfsc ?? "",
    bankBranch: undefined,
    bankUpiId: undefined,
  });
}
