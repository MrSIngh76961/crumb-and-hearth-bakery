import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(200).nullable().optional(),
  description: z.string().trim().min(5).optional(),
  categoryId: z.string().optional(),
  basePriceMinor: z.number().int().positive().optional(),
  imageUrl: z.string().min(1).optional(),
  mediaAssetId: z.string().nullable().optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const body = patchSchema.parse(await req.json());

    const product = await prisma.product.update({
      where: { id },
      data: body,
      include: { category: true, locationProducts: true },
    });
    return ok({ product });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;
    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
