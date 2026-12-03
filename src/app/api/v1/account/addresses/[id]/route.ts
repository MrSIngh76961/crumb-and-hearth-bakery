import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  label: z.string().trim().min(1).max(40).optional(),
  recipient: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  streetLine1: z.string().trim().min(3).max(200).optional(),
  streetLine2: z.string().trim().max(200).nullable().optional(),
  city: z.string().trim().min(2).max(80).optional(),
  state: z.string().trim().min(2).max(80).optional(),
  postalCode: z.string().trim().min(3).max(20).optional(),
  instructions: z.string().trim().max(300).nullable().optional(),
  isDefault: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const { id } = await context.params;
    const body = patchSchema.parse(await req.json());

    const existing = await prisma.customerAddress.findFirst({
      where: { id, customerId: user.customerProfileId ?? "__none__" },
    });
    if (!existing) {
      throw new ApiError(404, "ADDRESS_NOT_FOUND", "Address not found.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.isDefault) {
        await tx.customerAddress.updateMany({
          where: { customerId: user.customerProfileId! },
          data: { isDefault: false },
        });
      }
      return tx.customerAddress.update({
        where: { id },
        data: body,
      });
    });

    return ok({ address: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const { id } = await context.params;

    const deleted = await prisma.customerAddress.deleteMany({
      where: { id, customerId: user.customerProfileId ?? "__none__" },
    });
    if (deleted.count === 0) {
      throw new ApiError(404, "ADDRESS_NOT_FOUND", "Address not found.");
    }
    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
