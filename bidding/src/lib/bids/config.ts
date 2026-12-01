import { z } from "zod";

const configSchema = z.object({
  BIDDING_MAX_NEGOTIATION_OFFERS: z.coerce.number().int().min(2).max(100).default(20),
  BIDDING_MAX_VENDOR_PRICE_INR: z.coerce.number().positive().default(999_999_999_999.99),
});

export function getBiddingConfig() {
  return configSchema.parse(process.env);
}
