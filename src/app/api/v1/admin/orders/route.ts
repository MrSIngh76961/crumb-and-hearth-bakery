import { NextRequest } from "next/server";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as OrderStatus | null;
    const fulfillmentType = searchParams.get("fulfillmentType") as FulfillmentType | null;
    const locationId = searchParams.get("locationId") || undefined;
    const search = searchParams.get("search")?.trim();

    const orders = await prisma.order.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(fulfillmentType ? { fulfillmentType } : {}),
        ...(locationId ? { locationId } : {}),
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
        auditLogs: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
