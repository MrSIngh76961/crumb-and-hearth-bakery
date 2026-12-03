import { NextRequest } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
        customerId: user.customerProfileId ?? "__none__",
      },
      include: {
        items: true,
        location: { select: { id: true, name: true, address: true, phone: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
        payments: { select: { id: true, status: true, amountMinor: true, provider: true } },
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
