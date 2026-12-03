import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(180).nullable().optional(),
  address: z.string().trim().min(3).optional(),
  phone: z.string().trim().min(6).optional(),
  email: z.string().trim().email().optional(),
  isActive: z.boolean().optional(),
  acceptsPickup: z.boolean().optional(),
  acceptsDelivery: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const body = patchSchema.parse(await req.json());
    const location = await prisma.bakeryLocation.update({
      where: { id },
      data: body,
    });
    return ok({ location });
  } catch (err) {
    return handleApiError(err);
  }
}
