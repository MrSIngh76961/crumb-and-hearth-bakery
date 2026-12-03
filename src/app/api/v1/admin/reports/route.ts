import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const { searchParams } = new URL(req.url);
    const locationId = searchParams.get("locationId") || undefined;
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    const format = searchParams.get("format");

    const fromDate = fromParam ? new Date(fromParam) : undefined;
    const toDate = toParam ? new Date(toParam) : undefined;

    const orders = await prisma.order.findMany({
      where: {
        ...(locationId ? { locationId } : {}),
        ...(fromDate || toDate
          ? {
              createdAt: {
                ...(fromDate ? { gte: fromDate } : {}),
                ...(toDate ? { lte: toDate } : {}),
              },
            }
          : {}),
      },
      include: {
        location: { select: { id: true, name: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    if (format === "csv") {
      const header =
        "OrderNumber,Date,Location,Fulfillment,Status,PaymentStatus,TotalINR\n";
      const rows = orders
        .map((o) =>
          [
            o.orderNumber,
            o.createdAt.toISOString(),
            `"${o.location.name}"`,
            o.fulfillmentType,
            o.status,
            o.paymentStatus,
            (o.totalMinor / 100).toFixed(2),
          ].join(",")
        )
        .join("\n");

      return new NextResponse(header + rows, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="crumb-hearth-report.csv"',
        },
      });
    }

    const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenueMinor = activeOrders.reduce(
      (sum, o) => sum + o.totalMinor,
      0
    );
    const avgOrderMinor =
      activeOrders.length > 0
        ? Math.round(totalRevenueMinor / activeOrders.length)
        : 0;

    const byLocationMap = new Map<
      string,
      { locationId: string; locationName: string; orders: number; revenueMinor: number }
    >();
    const byProductMap = new Map<
      string,
      { productId: string; name: string; quantity: number; revenueMinor: number }
    >();

    let pickupCount = 0;
    let deliveryCount = 0;

    for (const o of activeOrders) {
      if (o.fulfillmentType === "PICKUP") pickupCount += 1;
      else deliveryCount += 1;

      const locEntry = byLocationMap.get(o.locationId) ?? {
        locationId: o.locationId,
        locationName: o.location.name,
        orders: 0,
        revenueMinor: 0,
      };
      locEntry.orders += 1;
      locEntry.revenueMinor += o.totalMinor;
      byLocationMap.set(o.locationId, locEntry);

      for (const item of o.items) {
        const pEntry = byProductMap.get(item.productId) ?? {
          productId: item.productId,
          name: item.productNameSnap,
          quantity: 0,
          revenueMinor: 0,
        };
        pEntry.quantity += item.quantity;
        pEntry.revenueMinor += item.lineTotalMinor;
        byProductMap.set(item.productId, pEntry);
      }
    }

    return ok({
      summary: {
        totalOrders: orders.length,
        activeOrders: activeOrders.length,
        cancelledOrders: orders.length - activeOrders.length,
        totalRevenueMinor,
        avgOrderMinor,
        fulfillmentSplit: {
          pickup: pickupCount,
          delivery: deliveryCount,
        },
      },
      byLocation: Array.from(byLocationMap.values()),
      topProducts: Array.from(byProductMap.values())
        .sort((a, b) => b.revenueMinor - a.revenueMinor)
        .slice(0, 10),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
