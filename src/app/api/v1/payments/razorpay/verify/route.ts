import { NextRequest } from "next/server";
import { z } from "zod";
import { verifyAndCapturePayment } from "@/server/services/payment.service";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const order = await verifyAndCapturePayment(body);
    return ok({ verified: true, orderNumber: order.orderNumber, order });
  } catch (err) {
    return handleApiError(err);
  }
}
