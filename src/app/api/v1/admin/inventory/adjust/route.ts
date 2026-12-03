import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const adjustSchema = z.object({
  locationId: z.string().min(1),
  productId: z.string().min(1),
  quantityDelta: z.number().int().refine((n) => n !== 0, "Delta cannot be 0"),
  type: z.enum(["RESTOCK", "SPOILAGE", "MANUAL_ADJUSTMENT"]),
  reason: z.string().trim().min(2).max(200),
});

export async function POST(req: NextRequest) {
  try {
    const actor = await requireRole(["ADMIN", "KITCHEN_MANAGER"]);
    const body = adjustSchema.parse(await req.json());

    if (
      actor.role !== "ADMIN" &&
      actor.locationId &&
      actor.locationId !== body.locationId
    ) {
      throw new ApiError(
        403,
        "BRANCH_FORBIDDEN",
        "You can only adjust stock for your assigned branch."
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const lp = await tx.locationProduct.findUnique({
        where: {
          locationId_productId: {
            locationId: body.locationId,
            productId: body.productId,
          },
        },
      });
      if (!lp) {
        throw new ApiError(
          404,
          "LOCATION_PRODUCT_NOT_FOUND",
          "Product is not configured for this branch."
        );
      }

      const newStock = Math.max(0, lp.stockQuantity + body.quantityDelta);
      const availability =
        newStock <= 0
          ? "SOLD_OUT"
          : newStock <= lp.lowStockThreshold
            ? "LOW_STOCK"
            : "IN_STOCK";

      const updated = await tx.locationProduct.update({
        where: { id: lp.id },
        data: {
          stockQuantity: newStock,
          availability,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          locationProductId: lp.id,
          type: body.type,
          quantityDelta: newStock - lp.stockQuantity,
          previousStock: lp.stockQuantity,
          newStock,
          reason: body.reason,
          actorUserId: actor.id,
        },
      });

      return { updated, movement };
    });

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
