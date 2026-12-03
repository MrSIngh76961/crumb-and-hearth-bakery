import { NextRequest } from "next/server";
import { requireRole, STAFF_ROLES } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(STAFF_ROLES);
    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
        ...(user.role === "ADMIN"
          ? {}
          : { locationId: user.locationId ?? "__none__" }),
      },
      include: {
        items: true,
        location: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
        auditLogs: { orderBy: { createdAt: "desc" } },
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
