import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const prefsSchema = z.object({
  notifyOrderUpdates: z.boolean().optional(),
  notifyPromotions: z.boolean().optional(),
  notifyWeeklyMenu: z.boolean().optional(),
  dietaryNotes: z.string().max(500).nullable().optional(),
});

export async function GET() {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const profile = await prisma.customerProfile.findUnique({
      where: { userId: user.id },
      select: {
        notifyOrderUpdates: true,
        notifyPromotions: true,
        notifyWeeklyMenu: true,
        dietaryNotes: true,
      },
    });
    return ok({ preferences: profile });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const body = prefsSchema.parse(await req.json());
    const preferences = await prisma.customerProfile.update({
      where: { userId: user.id },
      data: body,
      select: {
        notifyOrderUpdates: true,
        notifyPromotions: true,
        notifyWeeklyMenu: true,
        dietaryNotes: true,
      },
    });
    return ok({ preferences });
  } catch (err) {
    return handleApiError(err);
  }
}
