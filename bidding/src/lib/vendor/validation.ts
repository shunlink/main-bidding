import { z } from "zod";

import { VEHICLE_TYPES } from "@/features/client-requirements/types";

export const vehicleBodySchema = z.object({
  registration: z.string().trim().min(4).max(20),
  vehicleType: z.string().trim().max(80).optional(),
  isActive: z.boolean().optional().default(true),
});

export const vehicleUpdateSchema = vehicleBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required.",
);

export const driverBodySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(15).optional(),
  licenseNo: z.string().trim().min(4).max(40).optional(),
  isActive: z.boolean().optional().default(true),
});

export const driverUpdateSchema = driverBodySchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required.",
);

export const discoveryListQuerySchema = z.object({
  search: z.string().max(120).default(""),
  vehicleType: z.enum([...VEHICLE_TYPES, "ALL"]).default("ALL"),
  matchMyFleet: z
    .union([z.literal("true"), z.literal("false"), z.boolean()])
    .transform((value) => value === true || value === "true")
    .default(false),
  sortBy: z.enum(["publishedAt", "pickupAt"]).default("publishedAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export function parseDiscoveryListQuery(searchParams: URLSearchParams) {
  return discoveryListQuerySchema.parse({
    search: searchParams.get("search") ?? "",
    vehicleType: searchParams.get("vehicleType") ?? "ALL",
    matchMyFleet: searchParams.get("matchMyFleet") ?? "false",
    sortBy: searchParams.get("sortBy") ?? "publishedAt",
    sortDir: searchParams.get("sortDir") ?? "desc",
    page: searchParams.get("page") ?? "1",
    pageSize: searchParams.get("pageSize") ?? "20",
  });
}
