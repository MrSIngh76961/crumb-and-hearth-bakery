import crypto from "node:crypto";
import Razorpay from "razorpay";
import { prisma } from "@/server/db/prisma";
import { ApiError } from "@/server/http";
import { sendPaymentStatusEmail } from "./email.service";
import { formatPaise } from "@/lib/format";

function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new ApiError(
      503,
      "RAZORPAY_NOT_CONFIGURED",
      "Razorpay Test/Live credentials are not configured in environment variables."
    );
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function verifyRazorpayCheckoutSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new ApiError(
      503,
      "RAZORPAY_NOT_CONFIGURED",
      "RAZORPAY_KEY_SECRET is not configured."
    );
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(params.razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new ApiError(
      503,
      "WEBHOOK_SECRET_MISSING",
      "RAZORPAY_WEBHOOK_SECRET is not configured."
    );
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function createRazorpayOrderForOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: true },
  });
  if (!order) {
    throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
  }
  if (order.paymentStatus === "CAPTURED") {
    throw new ApiError(409, "ALREADY_PAID", "Order is already paid.");
  }
  if (order.status === "CANCELLED") {
    throw new ApiError(409, "ORDER_CANCELLED", "Cannot pay for a cancelled order.");
  }
  if (order.expiresAt && order.expiresAt <= new Date()) {
    throw new ApiError(409, "ORDER_EXPIRED", "Checkout session expired.");
  }

  const client = getRazorpayClient();
  const rzpOrder = await client.orders.create({
    amount: order.totalMinor,
    currency: "INR",
    receipt: order.orderNumber,
    notes: {
      orderId: order.id,
      orderNumber: order.orderNumber,
    },
  });

  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      provider: "RAZORPAY",
      currency: "INR",
      amountMinor: order.totalMinor,
      status: "PENDING",
      razorpayOrderId: rzpOrder.id,
      idempotencyKey: `rzp-${rzpOrder.id}`,
    },
  });

  return {
    paymentId: payment.id,
    razorpayOrderId: rzpOrder.id,
    amount: order.totalMinor,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
  };
}

export async function verifyAndCapturePayment(params: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const valid = verifyRazorpayCheckoutSignature({
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    razorpaySignature: params.razorpaySignature,
  });

  if (!valid) {
    throw new ApiError(
      400,
      "INVALID_PAYMENT_SIGNATURE",
      "Payment signature verification failed."
    );
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: params.razorpayOrderId },
    });
    if (!payment || payment.orderId !== params.orderId) {
      throw new ApiError(404, "PAYMENT_NOT_FOUND", "Payment record not found.");
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "CAPTURED",
        razorpayPaymentId: params.razorpayPaymentId,
        razorpaySignature: params.razorpaySignature,
      },
    });

    const order = await tx.order.update({
      where: { id: params.orderId },
      data: {
        paymentStatus: "CAPTURED",
        expiresAt: null,
      },
    });

    await tx.auditLog.create({
      data: {
        action: "PAYMENT_VERIFIED",
        entityType: "Order",
        entityId: order.id,
        orderId: order.id,
        metadata: {
          razorpayOrderId: params.razorpayOrderId,
          razorpayPaymentId: params.razorpayPaymentId,
        },
      },
    });

    return order;
  });

  await sendPaymentStatusEmail({
    to: updatedOrder.customerEmail,
    orderNumber: updatedOrder.orderNumber,
    status: "CAPTURED",
    amountInr: formatPaise(updatedOrder.totalMinor),
  });

  return updatedOrder;
}

export async function processRazorpayWebhookEvent(params: {
  eventId: string;
  eventType: string;
  payload: Record<string, unknown>;
}): Promise<{ duplicate: boolean }> {
  try {
    await prisma.webhookEvent.create({
      data: {
        provider: "RAZORPAY",
        eventId: params.eventId,
        eventType: params.eventType,
        payload: params.payload as object,
      },
    });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return { duplicate: true };
    }
    throw err;
  }

  const payloadObj = params.payload as {
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string } };
      refund?: { entity?: { id?: string; payment_id?: string; amount?: number } };
    };
  };

  if (params.eventType === "payment.captured") {
    const entity = payloadObj.payload?.payment?.entity;
    if (entity?.order_id && entity.id) {
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: entity.order_id },
      });
      if (payment) {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: { status: "CAPTURED", razorpayPaymentId: entity.id },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: { paymentStatus: "CAPTURED", expiresAt: null },
          }),
        ]);
      }
    }
  } else if (params.eventType === "payment.failed") {
    const entity = payloadObj.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: entity.order_id },
      });
      if (payment) {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: { status: "FAILED" },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: { paymentStatus: "FAILED" },
          }),
        ]);
      }
    }
  } else if (params.eventType === "refund.processed") {
    const refEntity = payloadObj.payload?.refund?.entity;
    if (refEntity?.id) {
      await prisma.refund.updateMany({
        where: { razorpayRefundId: refEntity.id },
        data: { status: "PROCESSED" },
      });
    }
  }

  return { duplicate: false };
}

export async function initiateRefund(params: {
  orderId: string;
  amountMinor?: number;
  reason: string;
  initiatedById?: string;
}) {
  const payment = await prisma.payment.findFirst({
    where: { orderId: params.orderId, status: "CAPTURED" },
    include: { order: true },
  });
  if (!payment) {
    throw new ApiError(
      400,
      "NO_CAPTURED_PAYMENT",
      "No captured payment found to refund."
    );
  }

  const refundAmount = params.amountMinor ?? payment.amountMinor;
  if (refundAmount <= 0 || refundAmount > payment.amountMinor) {
    throw new ApiError(400, "INVALID_REFUND_AMOUNT", "Invalid refund amount.");
  }

  let razorpayRefundId: string | null = null;
  let refundStatus = "PROCESSED";

  if (payment.provider === "RAZORPAY" && payment.razorpayPaymentId) {
    const client = getRazorpayClient();
    const rzpRefund = await client.payments.refund(payment.razorpayPaymentId, {
      amount: refundAmount,
      notes: { orderId: params.orderId, reason: params.reason },
    });
    razorpayRefundId = rzpRefund.id;
    refundStatus = rzpRefund.status === "processed" ? "PROCESSED" : "PENDING";
  }

  const isFull = refundAmount === payment.amountMinor;

  const refund = await prisma.$transaction(async (tx) => {
    const created = await tx.refund.create({
      data: {
        paymentId: payment.id,
        razorpayRefundId,
        amountMinor: refundAmount,
        reason: params.reason,
        status: refundStatus,
        initiatedById: params.initiatedById ?? null,
      },
    });

    await tx.payment.update({
      where: { id: payment.id },
      data: { status: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED" },
    });

    await tx.order.update({
      where: { id: params.orderId },
      data: {
        paymentStatus: isFull ? "REFUNDED" : "PARTIALLY_REFUNDED",
      },
    });

    await tx.auditLog.create({
      data: {
        action: "REFUND_INITIATED",
        entityType: "Order",
        entityId: params.orderId,
        orderId: params.orderId,
        actorUserId: params.initiatedById ?? null,
        metadata: { amountMinor: refundAmount, reason: params.reason, razorpayRefundId },
      },
    });

    return created;
  });

  await sendPaymentStatusEmail({
    to: payment.order.customerEmail,
    orderNumber: payment.order.orderNumber,
    status: "REFUNDED",
    amountInr: formatPaise(refundAmount),
  });

  return refund;
}

export async function expireUnpaidOrders(): Promise<{ expiredCount: number }> {
  const now = new Date();
  const expiredOrders = await prisma.order.findMany({
    where: {
      status: "NEW",
      paymentStatus: "PENDING",
      expiresAt: { lte: now },
    },
    include: { items: true },
  });

  for (const order of expiredOrders) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "NEW", paymentStatus: "PENDING" },
        data: { status: "CANCELLED", paymentStatus: "FAILED" },
      });
      if (updated.count === 0) return;

      for (const item of order.items) {
        const lp = await tx.locationProduct.findUnique({
          where: {
            locationId_productId: {
              locationId: order.locationId,
              productId: item.productId,
            },
          },
        });
        if (lp) {
          const newStock = lp.stockQuantity + item.quantity;
          await tx.locationProduct.update({
            where: { id: lp.id },
            data: {
              stockQuantity: newStock,
              availability:
                newStock <= 0
                  ? "SOLD_OUT"
                  : newStock <= lp.lowStockThreshold
                    ? "LOW_STOCK"
                    : "IN_STOCK",
            },
          });
          await tx.stockMovement.create({
            data: {
              locationProductId: lp.id,
              type: "ORDER_RESTORE",
              quantityDelta: item.quantity,
              previousStock: lp.stockQuantity,
              newStock,
              reason: `Expired unpaid checkout ${order.orderNumber}`,
              referenceOrderId: order.id,
            },
          });
        }
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: "NEW",
          toStatus: "CANCELLED",
          note: "Auto-cancelled: 15-minute payment window expired",
        },
      });
    });
  }

  return { expiredCount: expiredOrders.length };
}
