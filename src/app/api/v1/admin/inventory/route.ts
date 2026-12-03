import { NextRequest } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "KITCHEN_MANAGER"]);
    const { searchParams } = new URL(req.url);
    const locationId = searchParams.get("locationId") || undefined;

    const inventory = await prisma.locationProduct.findMany({
      where: locationId ? { locationId } : undefined,
      include: {
        location: { select: { id: true, name: true, slug: true } },
        product: { include: { category: true } },
        movements: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
      orderBy: [{ stockQuantity: "asc" }],
    });

    const movements = await prisma.stockMovement.findMany({
      where: locationId ? { locationProduct: { locationId } } : undefined,
      include: {
        locationProduct: {
          include: {
            product: { select: { name: true, sku: true } },
            location: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return ok({ inventory, movements });
  } catch (err) {
    return handleApiError(err);
  }
}
