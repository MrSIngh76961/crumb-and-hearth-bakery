import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    await requireRole(["ADMIN"]);

    const [orders, lowStockItems, totalCustomers, activeLocations] =
      await Promise.all([
        prisma.order.findMany({
          include: {
            items: true,
            location: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 25,
        }),
        prisma.locationProduct.findMany({
          where: {
            isEnabled: true,
            OR: [{ availability: "LOW_STOCK" }, { availability: "SOLD_OUT" }],
          },
          include: {
            product: { select: { name: true, imageUrl: true } },
            location: { select: { name: true } },
          },
          orderBy: { stockQuantity: "asc" },
          take: 10,
        }),
        prisma.customerProfile.count(),
        prisma.bakeryLocation.count({ where: { isActive: true } }),
      ]);

    const totalRevenueMinor = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalMinor, 0);

    return ok({
      kpis: {
        totalRevenueMinor,
        totalOrders: orders.length,
        totalCustomers,
        activeLocations,
      },
      recentOrders: orders.slice(0, 8),
      lowStockItems,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
