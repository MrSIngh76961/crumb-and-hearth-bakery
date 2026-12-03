import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().max(300).nullable().optional(),
  discountValue: z.number().int().min(0).optional(),
  minOrderMinor: z.number().int().min(0).optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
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
    const promotion = await prisma.promotion.update({
      where: { id },
      data: body,
    });
    return ok({ promotion });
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
    await prisma.promotion.delete({ where: { id } });
    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
