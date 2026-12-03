import { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { createOrder } from "@/server/services/order.service";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { ApiError, handleApiError, ok } from "@/server/http";

const createOrderSchema = z.object({
  locationId: z.string().optional(),
  fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
  promoCode: z.string().optional(),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email().toLowerCase(),
  customerPhone: z.string().trim().min(6).max(30),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  specialInstructions: z.string().max(500).optional(),
  deliveryAddress: z
    .object({
      streetLine1: z.string().trim().min(3),
      streetLine2: z.string().optional(),
      city: z.string().trim().min(2),
      state: z.string().trim().min(2),
      postalCode: z.string().trim().min(3),
      instructions: z.string().optional(),
    })
    .optional(),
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
    const ip = req.headers.get("x-forwarded-for") || "local";
    enforceRateLimit({ key: `orders:${ip}`, limit: 20, windowMs: 60_000 });

    const body = createOrderSchema.parse(await req.json());
    if (body.fulfillmentType === "DELIVERY" && !body.deliveryAddress) {
      throw new ApiError(
        400,
        "DELIVERY_ADDRESS_REQUIRED",
        "Delivery address is required for delivery orders."
      );
    }

    const sessionUser = await getCurrentUser();
    const order = await createOrder({
      customerProfileId: sessionUser?.customerProfileId ?? null,
      actorUserId: sessionUser?.id ?? null,
      actorRole: sessionUser?.role ?? null,
      locationId: body.locationId,
      fulfillmentType: body.fulfillmentType,
      postalCode: body.deliveryAddress?.postalCode,
      promoCode: body.promoCode,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      deliveryAddressSnap:
        body.fulfillmentType === "DELIVERY" ? body.deliveryAddress ?? null : null,
      scheduledDate: body.scheduledDate,
      scheduledTime: body.scheduledTime,
      specialInstructions: body.specialInstructions,
      items: body.items,
    });

    return ok({ order }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber")?.trim();
    const token = searchParams.get("token")?.trim();

    if (!orderNumber || !token) {
      throw new ApiError(
        400,
        "TRACKING_PARAMS_REQUIRED",
        "orderNumber and tracking token are required."
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        orderNumber,
        guestTrackingToken: token,
      },
      include: {
        items: true,
        location: { select: { id: true, name: true, address: true, phone: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    return ok({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
