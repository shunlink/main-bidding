import { z } from "zod";

/** PAN: 5 letters, 4 digits, 1 letter (entity type). */
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

/** GSTIN: 15-char GST identification number. */
const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Indian mobile: 10 digits starting 6–9. */
const MOBILE_REGEX = /^[6-9]\d{9}$/;

/** IFSC: 4 letters + 0 + 6 alphanumeric characters. */
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

export function normalizePan(pan: string): string {
  return pan.trim().toUpperCase();
}

export function normalizeGstin(gstin: string): string {
  return gstin.trim().toUpperCase();
}

export function normalizeIfsc(ifsc: string): string {
  return ifsc.trim().toUpperCase();
}

export function isValidIfsc(ifsc: string): boolean {
  return IFSC_REGEX.test(normalizeIfsc(ifsc));
}

export function isValidPan(pan: string): boolean {
  return PAN_REGEX.test(normalizePan(pan));
}

export function isValidGstin(gstin: string): boolean {
  return GSTIN_REGEX.test(normalizeGstin(gstin));
}

export function isValidMobile(mobile: string): boolean {
  return MOBILE_REGEX.test(normalizeMobile(mobile));
}

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(120),
    email: z.string().email("Enter a valid email").transform(normalizeEmail),
    mobile: z
      .string()
      .min(1, "Mobile number is required")
      .refine(isValidMobile, "Enter a valid 10-digit mobile number")
      .transform(normalizeMobile),
    password: passwordSchema,
    passwordConfirm: z.string(),
    accountType: z.enum(["CLIENT", "VENDOR"]),
    companyName: z.string().trim().min(2, "Company name is required").max(200),
    pan: z
      .string()
      .min(1, "PAN is required")
      .transform(normalizePan)
      .refine((value) => PAN_REGEX.test(value), "Enter a valid PAN"),
    isGstRegistered: z.boolean().optional().default(true),
    gstin: z
      .string()
      .min(1, "GSTIN is required")
      .transform(normalizeGstin)
      .refine((value) => isValidGstin(value), "Enter a valid GSTIN"),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.passwordConfirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["passwordConfirm"],
      });
    }
  });
