import crypto from "node:crypto";
import type {
  FulfillmentType,
  OrderStatus,
  UserRole,
} from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { ApiError } from "@/server/http";
import { computeCartQuote, type QuoteItemInput } from "./pricing.service";

const ALLOWED_TRANSITIONS: Record<
  OrderStatus,
  Array<{
    to: OrderStatus;
    roles: UserRole[];
    fulfillmentOnly?: FulfillmentType;
  }>
> = {
  NEW: [
    { to: "ACCEPTED", roles: ["KITCHEN_MANAGER", "ADMIN"] },
    { to: "CANCELLED", roles: ["CUSTOMER", "KITCHEN_MANAGER", "ADMIN"] },
  ],
  ACCEPTED: [
    { to: "PREPARING", roles: ["HEAD_BAKER", "KITCHEN_MANAGER", "ADMIN"] },
    { to: "CANCELLED", roles: ["KITCHEN_MANAGER", "ADMIN"] },
  ],
  PREPARING: [
    { to: "READY", roles: ["HEAD_BAKER", "KITCHEN_MANAGER", "ADMIN"] },
    { to: "CANCELLED", roles: ["ADMIN"] },
  ],
  READY: [
    {
      to: "COMPLETED",
      roles: ["PICKUP_COORDINATOR", "KITCHEN_MANAGER", "ADMIN"],
      fulfillmentOnly: "PICKUP",
    },
    {
      to: "OUT_FOR_DELIVERY",
      roles: ["DELIVERY_DISPATCHER", "KITCHEN_MANAGER", "ADMIN"],
      fulfillmentOnly: "DELIVERY",
    },
    { to: "CANCELLED", roles: ["ADMIN"] },
  ],
  OUT_FOR_DELIVERY: [
    {
      to: "COMPLETED",
      roles: ["DELIVERY_DISPATCHER", "KITCHEN_MANAGER", "ADMIN"],
      fulfillmentOnly: "DELIVERY",
    },
    { to: "CANCELLED", roles: ["ADMIN"] },
  ],
  COMPLETED: [],
  CANCELLED: [],
};

async function generateOrderNumber(): Promise<string> {
  const count = await prisma.order.count();
  return `CH-${1050 + count}`;
}

export async function createOrder(params: {
  customerProfileId?: string | null;
  actorUserId?: string | null;
  actorRole?: UserRole | null;
  locationId?: string;
  fulfillmentType: FulfillmentType;
  postalCode?: string;
  promoCode?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddressSnap?: {
    streetLine1: string;
    streetLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    instructions?: string;
  } | null;
  scheduledDate?: string;
  scheduledTime?: string;
  specialInstructions?: string;
  items: QuoteItemInput[];
}) {
  const quote = await computeCartQuote({
    locationId: params.locationId,
    fulfillmentType: params.fulfillmentType,
    postalCode: params.postalCode ?? params.deliveryAddressSnap?.postalCode,
    promoCode: params.promoCode,
    items: params.items,
  });

  const orderNumber = await generateOrderNumber();
  const guestTrackingToken = params.customerProfileId
    ? null
    : crypto.randomBytes(16).toString("hex");
  const pickupCode =
    params.fulfillmentType === "PICKUP"
      ? `PK-${crypto.randomInt(1000, 9999)}`
      : null;

  const expiryMinutes = Number(process.env.UNPAID_EXPIRY_MINUTES ?? "15");
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    // Atomically deduct stock per item with conditional update to prevent overselling
    for (const item of quote.items) {
      const lp = await tx.locationProduct.findUnique({
        where: {
          locationId_productId: {
            locationId: quote.location.id,
            productId: item.productId,
          },
        },
      });
      if (!lp) {
        throw new ApiError(400, "PRODUCT_UNAVAILABLE", `${item.name} unavailable.`);
      }

      const updated = await tx.locationProduct.updateMany({
        where: {
          id: lp.id,
          stockQuantity: { gte: item.quantity },
        },
        data: {
          stockQuantity: { decrement: item.quantity },
        },
      });

      if (updated.count === 0) {
        throw new ApiError(
          409,
          "INSUFFICIENT_STOCK",
          `${item.name} went out of stock while checking out.`
        );
      }

      const newStock = lp.stockQuantity - item.quantity;
      const newAvailability =
        newStock <= 0
          ? "SOLD_OUT"
          : newStock <= lp.lowStockThreshold
            ? "LOW_STOCK"
            : "IN_STOCK";

      await tx.locationProduct.update({
        where: { id: lp.id },
        data: { availability: newAvailability },
      });

      await tx.stockMovement.create({
        data: {
          locationProductId: lp.id,
          type: "ORDER_DEDUCTION",
          quantityDelta: -item.quantity,
          previousStock: lp.stockQuantity,
          newStock,
          reason: `Order ${orderNumber}`,
          actorUserId: params.actorUserId ?? null,
        },
      });
    }

    if (quote.promotionId) {
      await tx.promotion.update({
        where: { id: quote.promotionId },
        data: { usageCount: { increment: 1 } },
      });
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        customerId: params.customerProfileId ?? null,
        guestTrackingToken,
        locationId: quote.location.id,
        promotionId: quote.promotionId,
        fulfillmentType: params.fulfillmentType,
        status: "NEW",
        paymentStatus: "PENDING",
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        deliveryAddressSnap: params.deliveryAddressSnap ?? undefined,
        pickupCode,
        specialInstructions: params.specialInstructions ?? null,
        scheduledDate: params.scheduledDate ?? null,
        scheduledTime: params.scheduledTime ?? null,
        estimatedReadyLabel:
          params.scheduledTime || "Ready in ~35–45 mins",
        subtotalMinor: quote.subtotalMinor,
        discountMinor: quote.discountMinor,
        deliveryFeeMinor: quote.deliveryFeeMinor,
        taxMinor: quote.taxMinor,
        totalMinor: quote.totalMinor,
        assignedBakerId: null,
        assignedDriverName: null,
        expiresAt,
        items: {
          create: quote.items.map((i) => ({
            productId: i.productId,
            productNameSnap: i.name,
            unitPriceMinor: i.unitPriceMinor,
            quantity: i.quantity,
            lineTotalMinor: i.lineTotalMinor,
          })),
        },
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: "NEW",
            actorUserId: params.actorUserId ?? null,
            actorRole: params.actorRole ?? null,
            note: "Order placed",
          },
        },
        payments: {
          create: {
            provider: "LOCAL_DEV",
            currency: "INR",
            amountMinor: quote.totalMinor,
            status: "PENDING",
            idempotencyKey: `local-${orderNumber}-${crypto.randomUUID()}`,
          },
        },
      },
      include: {
        items: true,
        location: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    return order;
  });
}

export async function transitionOrderStatus(params: {
  orderId: string;
  toStatus: OrderStatus;
  actorUserId: string;
  actorRole: UserRole;
  staffLocationId?: string | null;
  note?: string;
  assignedBakerId?: string;
  assignedDriverName?: string;
  customerProfileId?: string | null;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: { items: true },
    });
    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    // Location scoping for non-admin staff
    if (
      params.actorRole !== "ADMIN" &&
      params.actorRole !== "CUSTOMER" &&
      params.staffLocationId &&
      order.locationId !== params.staffLocationId
    ) {
      throw new ApiError(
        403,
        "BRANCH_FORBIDDEN",
        "You can only update orders assigned to your bakery branch."
      );
    }

    // Customer ownership check + NEW-only cancellation rule
    if (params.actorRole === "CUSTOMER") {
      if (!params.customerProfileId || order.customerId !== params.customerProfileId) {
        throw new ApiError(403, "FORBIDDEN", "You do not own this order.");
      }
      if (params.toStatus !== "CANCELLED" || order.status !== "NEW") {
        throw new ApiError(
          409,
          "CANCELLATION_NOT_ALLOWED",
          "Customers can only cancel orders while status is NEW. Please contact support for later cancellations."
        );
      }
    }

    const validRules = ALLOWED_TRANSITIONS[order.status] ?? [];
    const rule = validRules.find(
      (r) =>
        r.to === params.toStatus &&
        r.roles.includes(params.actorRole) &&
        (!r.fulfillmentOnly || r.fulfillmentOnly === order.fulfillmentType)
    );

    if (!rule) {
      throw new ApiError(
        409,
        "INVALID_TRANSITION",
        `Cannot transition order from ${order.status} to ${params.toStatus} as ${params.actorRole}.`
      );
    }

    const updatedCount = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: {
        status: params.toStatus,
        assignedBakerId: params.assignedBakerId ?? order.assignedBakerId,
        assignedDriverName: params.assignedDriverName ?? order.assignedDriverName,
      },
    });

    if (updatedCount.count === 0) {
      throw new ApiError(
        409,
        "CONCURRENT_MODIFICATION",
        "Order status was updated by another user. Please refresh."
      );
    }

    // Restore inventory on cancellation
    if (params.toStatus === "CANCELLED") {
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
              reason: `Cancelled ${order.orderNumber}`,
              actorUserId: params.actorUserId,
              referenceOrderId: order.id,
            },
          });
        }
      }
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: params.toStatus,
        actorUserId: params.actorUserId,
        actorRole: params.actorRole,
        note: params.note ?? null,
      },
    });

    return tx.order.findUnique({
      where: { id: order.id },
      include: {
        items: true,
        location: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });
  });
}

export async function overrideOrderLocation(params: {
  orderId: string;
  toLocationId: string;
  actorUserId: string;
  reason: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: params.orderId } });
    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    }
    const target = await tx.bakeryLocation.findUnique({
      where: { id: params.toLocationId },
    });
    if (!target || !target.isActive) {
      throw new ApiError(404, "LOCATION_NOT_FOUND", "Target bakery branch not found.");
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { locationId: target.id },
      include: {
        items: true,
        location: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    await tx.auditLog.create({
      data: {
        action: "ORDER_BRANCH_OVERRIDE",
        entityType: "Order",
        entityId: order.id,
        orderId: order.id,
        actorUserId: params.actorUserId,
        actorRole: "ADMIN",
        metadata: {
          fromLocationId: order.locationId,
          toLocationId: target.id,
          reason: params.reason,
        },
      },
    });

    return updated;
  });
}
