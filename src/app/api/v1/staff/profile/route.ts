import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole, STAFF_ROLES } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  isOnDuty: z.boolean().optional(),
  shiftLabel: z.string().trim().max(80).optional(),
});

export async function GET() {
  try {
    const user = await requireRole(STAFF_ROLES);
    return ok({ staff: user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole(STAFF_ROLES);
    if (!user.staffProfileId) {
      throw new ApiError(400, "NO_STAFF_PROFILE", "No staff profile linked.");
    }
    const body = patchSchema.parse(await req.json());

    const updated = await prisma.staffProfile.update({
      where: { id: user.staffProfileId },
      data: body,
      include: {
        location: { select: { id: true, name: true } },
      },
    });

    return ok({ staffProfile: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
