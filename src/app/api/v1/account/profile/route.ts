import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  preferredLocationId: z.string().nullable().optional(),
  dietaryNotes: z.string().max(500).nullable().optional(),
  defaultFulfillment: z.enum(["PICKUP", "DELIVERY"]).optional(),
});

export async function GET() {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        createdAt: true,
        customerProfile: true,
      },
    });
    if (!profile) {
      throw new ApiError(404, "USER_NOT_FOUND", "Profile not found.");
    }
    return ok({ profile });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const body = updateProfileSchema.parse(await req.json());

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        customerProfile: {
          update: {
            ...(body.preferredLocationId !== undefined
              ? { preferredLocationId: body.preferredLocationId }
              : {}),
            ...(body.dietaryNotes !== undefined
              ? { dietaryNotes: body.dietaryNotes }
              : {}),
            ...(body.defaultFulfillment !== undefined
              ? { defaultFulfillment: body.defaultFulfillment }
              : {}),
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        customerProfile: true,
      },
    });

    return ok({ profile: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
