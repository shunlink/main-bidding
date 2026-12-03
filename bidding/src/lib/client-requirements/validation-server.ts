import { z } from "zod";

import {
  listQuerySchema,
  requirementFormClientSchema,
  requirementFormSchema,
} from "@/features/client-requirements/validation";

export const createRequirementBodySchema = requirementFormClientSchema.extend({
  singleTruck: z.boolean().optional().default(true),
});

export const updateRequirementBodySchema = createRequirementBodySchema
  .partial()
  .extend({
    expectedVersion: z.number().int().positive(),
  });

export { requirementFormSchema };

export const publishRequirementBodySchema = z
  .object({
    expectedVersion: z.number().int().positive().optional(),
  })
  .optional();

export const cancelRequirementBodySchema = z
  .object({
    reason: z.string().trim().max(500).optional(),
  })
  .optional();

export function parseListQuery(searchParams: URLSearchParams) {
  const pickupFrom = searchParams.get("pickupFrom")?.trim() || undefined;
  const pickupTo = searchParams.get("pickupTo")?.trim() || undefined;
  const raw = {
    search: searchParams.get("search") ?? "",
    status: searchParams.get("status") ?? "ALL",
    vehicleType: searchParams.get("vehicleType") ?? "ALL",
    ...(pickupFrom ? { pickupFrom } : {}),
    ...(pickupTo ? { pickupTo } : {}),
    sortBy: searchParams.get("sortBy") ?? "updatedAt",
    sortDir: searchParams.get("sortDir") ?? "desc",
    page: Number(searchParams.get("page") ?? "1"),
    pageSize: Number(searchParams.get("pageSize") ?? "20"),
  };
  return listQuerySchema.parse(raw);
}

export type CreateRequirementInput = z.infer<typeof createRequirementBodySchema>;
export type UpdateRequirementInput = z.infer<typeof updateRequirementBodySchema>;
