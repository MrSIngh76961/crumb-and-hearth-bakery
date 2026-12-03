import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const createProductSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(200).optional(),
  description: z.string().trim().min(5),
  categoryId: z.string().min(1),
  basePriceMinor: z.number().int().positive(),
  imageUrl: z.string().min(1),
  mediaAssetId: z.string().optional(),
  weightOrSize: z.string().optional(),
  allergens: z.array(z.string()).optional(),
  dietaryTags: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  initialStock: z.number().int().min(0).default(20),
  locationId: z.string().optional(),
});

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const products = await prisma.product.findMany({
      include: {
        category: true,
        locationProducts: {
          include: { location: { select: { id: true, name: true, slug: true } } },
        },
      },
      orderBy: { name: "asc" },
    });
    return ok({ products });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = createProductSchema.parse(await req.json());

    const locations = body.locationId
      ? [{ id: body.locationId }]
      : await prisma.bakeryLocation.findMany({
          where: { isActive: true },
          select: { id: true },
        });

    const product = await prisma.product.create({
      data: {
        sku: body.sku,
        slug: body.slug,
        name: body.name,
        subtitle: body.subtitle ?? null,
        description: body.description,
        categoryId: body.categoryId,
        basePriceMinor: body.basePriceMinor,
        imageUrl: body.imageUrl,
        mediaAssetId: body.mediaAssetId ?? null,
        weightOrSize: body.weightOrSize ?? null,
        allergens: body.allergens ?? [],
        dietaryTags: body.dietaryTags ?? [],
        isFeatured: body.isFeatured ?? false,
        isBestseller: body.isBestseller ?? false,
        locationProducts: {
          create: locations.map((loc) => ({
            locationId: loc.id,
            stockQuantity: body.initialStock,
            availability:
              body.initialStock <= 0
                ? "SOLD_OUT"
                : body.initialStock <= 5
                  ? "LOW_STOCK"
                  : "IN_STOCK",
          })),
        },
      },
      include: {
        category: true,
        locationProducts: true,
      },
    });

    return ok({ product }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
