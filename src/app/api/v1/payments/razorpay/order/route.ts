import { NextRequest } from "next/server";
import { z } from "zod";
import { createRazorpayOrderForOrder } from "@/server/services/payment.service";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  orderId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    enforceRateLimit({ key: `rzp-order:${ip}`, limit: 20, windowMs: 60_000 });

    const body = schema.parse(await req.json());
    const result = await createRazorpayOrderForOrder(body.orderId);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
