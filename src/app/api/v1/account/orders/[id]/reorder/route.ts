import { NextRequest } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: { id, customerId: user.customerProfileId ?? "__none__" },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    const reorderItems = order.items
      .filter((i) => i.product.isActive)
      .map((i) => ({
        productId: i.productId,
        name: i.product.name,
        quantity: i.quantity,
        unitPriceMinor: i.product.basePriceMinor,
        imageUrl: i.product.imageUrl,
      }));

    return ok({ items: reorderItems, locationId: order.locationId });
  } catch (err) {
    return handleApiError(err);
  }
}
