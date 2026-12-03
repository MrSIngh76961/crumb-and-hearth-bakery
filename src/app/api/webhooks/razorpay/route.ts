import { NextRequest } from "next/server";
import {
  processRazorpayWebhookEvent,
  verifyRazorpayWebhookSignature,
} from "@/server/services/payment.service";
import { ApiError, handleApiError, ok } from "@/server/http";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!signature || !verifyRazorpayWebhookSignature(rawBody, signature)) {
      throw new ApiError(401, "INVALID_WEBHOOK_SIGNATURE", "Invalid Razorpay signature.");
    }

    const parsed = JSON.parse(rawBody) as {
      event?: string;
      payload?: Record<string, unknown>;
    };
    const eventId =
      req.headers.get("x-razorpay-event-id") ||
      `${parsed.event || "unknown"}:${rawBody.slice(0, 64)}`;

    const result = await processRazorpayWebhookEvent({
      eventId,
      eventType: parsed.event || "unknown",
      payload: parsed as Record<string, unknown>,
    });

    return ok({ received: true, duplicate: result.duplicate });
  } catch (err) {
    return handleApiError(err);
  }
}
