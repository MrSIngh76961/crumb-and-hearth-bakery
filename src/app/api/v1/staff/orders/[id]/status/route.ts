import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole, STAFF_ROLES } from "@/server/auth/rbac";
import { transitionOrderStatus } from "@/server/services/order.service";
import { handleApiError, ok } from "@/server/http";

const statusSchema = z.object({
  toStatus: z.enum([
    "ACCEPTED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "COMPLETED",
    "CANCELLED",
  ]),
  note: z.string().max(300).optional(),
  assignedBakerId: z.string().optional(),
  assignedDriverName: z.string().max(100).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(STAFF_ROLES);
    const { id } = await context.params;
    const body = statusSchema.parse(await req.json());

    const order = await transitionOrderStatus({
      orderId: id,
      toStatus: body.toStatus,
      actorUserId: user.id,
      actorRole: user.role,
      staffLocationId: user.locationId,
      note: body.note,
      assignedBakerId: body.assignedBakerId,
      assignedDriverName: body.assignedDriverName,
    });

    return ok({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
