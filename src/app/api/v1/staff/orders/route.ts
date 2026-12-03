import { NextRequest } from "next/server";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import { requireRole, STAFF_ROLES } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    const user = await requireRole(STAFF_ROLES);
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status") as OrderStatus | null;
    const fulfillmentParam = searchParams.get("fulfillmentType") as FulfillmentType | null;
    const search = searchParams.get("search")?.trim();
    const requestedLocationId = searchParams.get("locationId") || undefined;

    const locationIdFilter =
      user.role === "ADMIN" ? requestedLocationId : user.locationId ?? "__none__";

    const orders = await prisma.order.findMany({
      where: {
        ...(locationIdFilter ? { locationId: locationIdFilter } : {}),
        ...(statusParam ? { status: statusParam } : {}),
        ...(fulfillmentParam ? { fulfillmentType: fulfillmentParam } : {}),
        ...(search
          ? {
              OR: [
                { orderNumber: { contains: search, mode: "insensitive" } },
                { customerName: { contains: search, mode: "insensitive" } },
                { customerEmail: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        items: true,
        location: { select: { id: true, name: true, slug: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
