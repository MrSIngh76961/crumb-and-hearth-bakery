import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    const locations = await prisma.bakeryLocation.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: {
        deliveryZones: { where: { isActive: true } },
        slots: { where: { isActive: true }, orderBy: { startHour: "asc" } },
      },
    });
    return ok({ locations });
  } catch (err) {
    return handleApiError(err);
  }
}
