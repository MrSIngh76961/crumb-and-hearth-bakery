import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const putSchema = z.object({
  zones: z
    .array(
      z.object({
        name: z.string().min(2),
        postalCodes: z.array(z.string().min(3)),
        deliveryFeeMinor: z.number().int().min(0),
        freeThresholdMinor: z.number().int().min(0).nullable().optional(),
        minOrderMinor: z.number().int().min(0).default(0),
        estimatedMinutes: z.number().int().positive().default(45),
        isActive: z.boolean().default(true),
      })
    )
    .optional(),
  slots: z
    .array(
      z.object({
        fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
        label: z.string().min(3),
        startHour: z.number().int().min(0).max(23),
        endHour: z.number().int().min(0).max(23),
        maxOrders: z.number().int().positive().default(20),
        isActive: z.boolean().default(true),
      })
    )
    .optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const [zones, slots] = await Promise.all([
      prisma.deliveryZone.findMany({ where: { locationId: id } }),
      prisma.fulfillmentSlot.findMany({
        where: { locationId: id },
        orderBy: { startHour: "asc" },
      }),
    ]);
    return ok({ zones, slots });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const body = putSchema.parse(await req.json());

    await prisma.$transaction(async (tx) => {
      if (body.zones) {
        await tx.deliveryZone.deleteMany({ where: { locationId: id } });
        if (body.zones.length > 0) {
          await tx.deliveryZone.createMany({
            data: body.zones.map((zItem) => ({
              locationId: id,
              name: zItem.name,
              postalCodes: zItem.postalCodes,
              deliveryFeeMinor: zItem.deliveryFeeMinor,
              freeThresholdMinor: zItem.freeThresholdMinor ?? null,
              minOrderMinor: zItem.minOrderMinor,
              estimatedMinutes: zItem.estimatedMinutes,
              isActive: zItem.isActive,
            })),
          });
        }
      }
      if (body.slots) {
        await tx.fulfillmentSlot.deleteMany({ where: { locationId: id } });
        if (body.slots.length > 0) {
          await tx.fulfillmentSlot.createMany({
            data: body.slots.map((s) => ({
              locationId: id,
              fulfillmentType: s.fulfillmentType,
              label: s.label,
              startHour: s.startHour,
              endHour: s.endHour,
              maxOrders: s.maxOrders,
              isActive: s.isActive,
            })),
          });
        }
      }
    });

    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
