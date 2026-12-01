import { z } from "zod";

export const emptyVehicleBodySchema = z.object({
  vendorCompanyId: z.string().min(1, "Company is required."),
  currentLocation: z.string().trim().min(2, "Current location is required.").max(200),
  preferredDestination: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value === "" ? undefined : value)),
  vehicleType: z.string().trim().min(1, "Vehicle type is required.").max(80),
  availableDate: z
    .string()
    .min(1, "Availability date is required.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid availability date."),
});
