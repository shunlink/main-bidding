import { z } from "zod";

const moneyString = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount with up to 2 decimal places.");

export const submitVendorBidBodySchema = z.object({
  vendorPriceInr: moneyString,
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const counterVendorBidBodySchema = z.object({
  vendorPriceInr: moneyString,
  expectedLatestOfferId: z.string().min(1),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const counterClientBidBodySchema = z.object({
  clientPriceInr: moneyString,
  expectedLatestOfferId: z.string().min(1),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const acceptOfferBodySchema = z.object({
  offerId: z.string().min(1),
});

export const awardRequirementBodySchema = z.object({
  bidId: z.string().min(1),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

function queryParamOrUndefined(val: unknown): unknown {
  if (val === null || val === undefined || val === "") {
    return undefined;
  }
  return val;
}

export const clientBidsListQuerySchema = z.object({
  page: z.preprocess(
    queryParamOrUndefined,
    z.coerce.number().int().min(1).default(1),
  ),
  pageSize: z.preprocess(
    queryParamOrUndefined,
    z.coerce.number().int().min(1).max(50).default(20),
  ),
  status: z.preprocess(
    queryParamOrUndefined,
    z.enum(["ALL", "ACTIVE", "AGREED", "CLOSED"]).default("ALL"),
  ),
});

export const vendorBidsListQuerySchema = z.object({
  page: z.preprocess(
    queryParamOrUndefined,
    z.coerce.number().int().min(1).default(1),
  ),
  pageSize: z.preprocess(
    queryParamOrUndefined,
    z.coerce.number().int().min(1).max(50).default(20),
  ),
  status: z.preprocess(
    queryParamOrUndefined,
    z.enum(["ALL", "ACTIVE", "AGREED", "CLOSED"]).default("ALL"),
  ),
});
