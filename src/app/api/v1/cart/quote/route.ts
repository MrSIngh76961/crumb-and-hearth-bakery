import { NextRequest } from "next/server";
import { z } from "zod";
import { computeCartQuote } from "@/server/services/pricing.service";
import { handleApiError, ok } from "@/server/http";

const quoteSchema = z.object({
  locationId: z.string().optional(),
  fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
  postalCode: z.string().optional(),
  promoCode: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive().max(100),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = quoteSchema.parse(await req.json());
    const quote = await computeCartQuote(body);
    return ok({ quote });
  } catch (err) {
    return handleApiError(err);
  }
}
