import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    const user = await requireRole(["CUSTOMER"]);
    if (!user.customerProfileId) {
      return ok({ orders: [] });
    }

    const orders = await prisma.order.findMany({
      where: { customerId: user.customerProfileId },
      include: {
        items: true,
        location: { select: { id: true, name: true, address: true } },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
