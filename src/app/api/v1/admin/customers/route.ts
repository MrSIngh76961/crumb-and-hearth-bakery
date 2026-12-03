import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const customers = await prisma.customerProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            createdAt: true,
          },
        },
        addresses: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            totalMinor: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ customers });
  } catch (err) {
    return handleApiError(err);
  }
}
