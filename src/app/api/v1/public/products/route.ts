import { NextRequest } from "next/server";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const locationId = searchParams.get("locationId") || undefined;
    const categorySlug = searchParams.get("category") || undefined;
    const search = searchParams.get("search")?.trim() || undefined;
    const featured = searchParams.get("featured") === "true";

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(featured ? { isFeatured: true } : {}),
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { subtitle: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        locationProducts: {
          where: locationId ? { locationId, isEnabled: true } : { isEnabled: true },
          include: { location: { select: { id: true, slug: true, name: true } } },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    });

    return ok({ products });
  } catch (err) {
    return handleApiError(err);
  }
}
