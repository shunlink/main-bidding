import { z } from "zod";

import {
  MIN_BID_DURATION_HOURS,
  PICKUP_CLOSE_BUFFER_HOURS,
} from "@/lib/auction/auction-close-schedule";

import { deriveRequirementTitle } from "./derive-requirement-title";
import { REQUIREMENT_STATUSES, VEHICLE_TYPES } from "./types";

const MS_PER_HOUR = 60 * 60 * 1000;

const locationSchema = z.object({
  label: z.string().trim().min(3, "Enter a location name or address (min 3 characters)"),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: z
    .string()
    .trim()
    .optional()
    .refine(
      (value) => !value || /^\d{6}$/.test(value),
      "PIN code must be 6 digits",
    ),
});

const timingSchema = z
  .object({
    pickupAt: z.string().min(1, "Pickup date and time is required"),
    deliveryBy: z.string().optional(),
    bidDurationHours: z.coerce
      .number({ invalid_type_error: "Bid window hours is required" })
      .int("Bid window must be a whole number of hours")
      .min(
        MIN_BID_DURATION_HOURS,
        `Bid window must be at least ${MIN_BID_DURATION_HOURS} hours`,
      )
      .max(168, "Bid window cannot exceed 168 hours (1 week)"),
  })
  .superRefine((value, ctx) => {
    const pickup = Date.parse(value.pickupAt);
    if (Number.isNaN(pickup)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pickup date and time is invalid",
        path: ["pickupAt"],
      });
      return;
    }
    const now = Date.now();
    if (pickup <= now) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pickup must be in the future",
        path: ["pickupAt"],
      });
    }
    const minPickupMs =
      now +
      (value.bidDurationHours + PICKUP_CLOSE_BUFFER_HOURS) * MS_PER_HOUR;
    if (pickup < minPickupMs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Pickup must be at least ${value.bidDurationHours + PICKUP_CLOSE_BUFFER_HOURS} hours from now (bid window + 1h buffer before pickup)`,
        path: ["pickupAt"],
      });
    }
    if (value.deliveryBy) {
      const delivery = Date.parse(value.deliveryBy);
      if (Number.isNaN(delivery)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Delivery deadline is invalid",
          path: ["deliveryBy"],
        });
        return;
      }
      if (delivery < pickup) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Delivery must be after pickup",
          path: ["deliveryBy"],
        });
      }
    }
  });

const requiredBudgetSchema = z
  .string()
  .trim()
  .min(1, "Client budget is required")
  .refine(
    (value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0,
    "Budget must be a positive amount with up to 2 decimal places",
  );

const requirementFormFieldsSchema = z.object({
  pickup: locationSchema,
  destination: locationSchema,
  timing: timingSchema,
  materialDescription: z
    .string()
    .trim()
    .min(10, "Describe the material (min 10 characters)"),
  quantity: z.coerce
    .number({ invalid_type_error: "Quantity is required" })
    .positive("Quantity must be greater than zero")
    .max(1_000_000, "Quantity is too large"),
  quantityUnit: z.enum(["MT", "UNITS", "TRIPS"]),
  vehicleType: z.enum(VEHICLE_TYPES),
  vehicleRequirements: z
    .string()
    .trim()
    .max(500, "Vehicle requirements must be at most 500 characters"),
  clientBudgetInr: requiredBudgetSchema,
  additionalInstructions: z
    .string()
    .trim()
    .max(2000, "Instructions must be at most 2000 characters"),
});

export const requirementFormSchema = requirementFormFieldsSchema
  .extend({
    title: z.preprocess(
      (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
      z
        .string()
        .trim()
        .min(5, "Title must be at least 5 characters")
        .max(120, "Title must be at most 120 characters")
        .optional(),
    ),
  })
  .transform((data) => ({
    ...data,
    title: deriveRequirementTitle(data.pickup, data.destination),
  }));

/** Client form/API payload without a manual load title. */
export const requirementFormClientSchema = requirementFormFieldsSchema;

export type RequirementFormClientInput = z.infer<typeof requirementFormClientSchema>;

export type RequirementFormFieldErrors = {
  form?: string;
  title?: string;
  materialDescription?: string;
  quantity?: string;
  quantityUnit?: string;
  vehicleType?: string;
  vehicleRequirements?: string;
  clientBudgetInr?: string;
  additionalInstructions?: string;
  pickup?: Partial<Record<keyof z.infer<typeof locationSchema>, string>>;
  destination?: Partial<Record<keyof z.infer<typeof locationSchema>, string>>;
  timing?: Partial<Record<"pickupAt" | "deliveryBy" | "bidDurationHours", string>>;
};

function mapRequirementFormIssues(
  issues: z.ZodIssue[],
): RequirementFormFieldErrors {
  const errors: RequirementFormFieldErrors = {};
  for (const issue of issues) {
    const [root, nested] = issue.path;
    if (root === "pickup" && typeof nested === "string") {
      errors.pickup = { ...(errors.pickup ?? {}), [nested]: issue.message };
    } else if (root === "destination" && typeof nested === "string") {
      errors.destination = {
        ...(errors.destination ?? {}),
        [nested]: issue.message,
      };
    } else if (root === "timing" && typeof nested === "string") {
      errors.timing = { ...(errors.timing ?? {}), [nested]: issue.message };
    } else if (typeof root === "string" && nested === undefined) {
      (errors as Record<string, string | undefined>)[root] = issue.message;
    } else {
      errors.form = issue.message;
    }
  }
  return errors;
}

const requirementFormStep0Schema = requirementFormClientSchema.pick({
  pickup: true,
  destination: true,
  timing: true,
});

const requirementFormStep1Schema = requirementFormClientSchema.pick({
  materialDescription: true,
  quantity: true,
  quantityUnit: true,
  vehicleType: true,
  vehicleRequirements: true,
});

const requirementFormStep2Schema = requirementFormClientSchema.pick({
  clientBudgetInr: true,
  additionalInstructions: true,
});

export function validateRequirementFormStep(
  step: number,
  values: z.input<typeof requirementFormClientSchema>,
): { success: true } | { success: false; errors: RequirementFormFieldErrors } {
  const schema =
    step === 0
      ? requirementFormStep0Schema
      : step === 1
        ? requirementFormStep1Schema
        : requirementFormStep2Schema;
  const result = schema.safeParse(values);
  if (result.success) {
    return { success: true };
  }
  return { success: false, errors: mapRequirementFormIssues(result.error.issues) };
}

export function validateRequirementForm(
  values: z.input<typeof requirementFormClientSchema>,
): { success: true; data: z.infer<typeof requirementFormSchema> } | {
  success: false;
  errors: RequirementFormFieldErrors;
} {
  const result = requirementFormSchema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data };
  }

  return { success: false, errors: mapRequirementFormIssues(result.error.issues) };
}

export const listQuerySchema = z.object({
  search: z.string(),
  status: z.union([z.literal("ALL"), z.enum(REQUIREMENT_STATUSES)]),
  vehicleType: z.union([z.literal("ALL"), z.enum(VEHICLE_TYPES)]),
  sortBy: z.enum(["pickupAt", "updatedAt", "status"]),
  sortDir: z.enum(["asc", "desc"]),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive().max(100),
});
