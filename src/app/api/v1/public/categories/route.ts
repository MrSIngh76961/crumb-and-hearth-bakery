import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
    return ok({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}
