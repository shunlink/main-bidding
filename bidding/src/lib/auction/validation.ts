import { z } from "zod";

export const bidAmountSchema = z
  .number({
    required_error: "bidAmount is required",
    invalid_type_error: "bidAmount must be a number",
  })
  .positive("bidAmount must be a positive number")
  .finite()
  .refine(
    (value) => Number.isInteger(Math.round(value * 100)),
    "bidAmount must have at most 2 decimal places",
  );

export const vendorAuctionBidBodySchema = z.object({
  vendorCompanyId: z.string().trim().min(1, "vendorCompanyId is required"),
  bidAmount: bidAmountSchema,
});

export const curatedQuoteInputSchema = z.object({
  vendorCompanyId: z.string().trim().min(1, "vendorCompanyId is required"),
  vendorPrice: bidAmountSchema,
  clientPrice: bidAmountSchema,
});

export type CurateQuoteInput = z.infer<typeof curatedQuoteInputSchema>;

export const curateQuotesBodySchema = z
  .array(curatedQuoteInputSchema)
  .min(1, "At least one quote is required")
  .max(5, "A maximum of 5 curated quotes is allowed")
  .superRefine((quotes, ctx) => {
    const vendors = new Set<string>();
    for (const [index, quote] of quotes.entries()) {
      if (vendors.has(quote.vendorCompanyId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate vendor in curated quotes",
          path: [index, "vendorCompanyId"],
        });
      }
      vendors.add(quote.vendorCompanyId);
    }
  });

export const awardCuratedQuoteBodySchema = z.object({
  quoteId: z.string().trim().min(1, "quoteId is required"),
  penaltyAccepted: z.literal(true, {
    errorMap: () => ({
      message: "penaltyAccepted must be true to award a curated quote",
    }),
  }),
});
