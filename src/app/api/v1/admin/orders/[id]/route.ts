import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import {
  overrideOrderLocation,
  transitionOrderStatus,
} from "@/server/services/order.service";
import { ApiError, handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  toStatus: z
    .enum([
      "ACCEPTED",
      "PREPARING",
      "READY",
      "OUT_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  overrideLocationId: z.string().optional(),
  reason: z.string().max(300).optional(),
  note: z.string().max(300).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const body = patchSchema.parse(await req.json());

    let updatedOrder = null;

    if (body.overrideLocationId) {
      updatedOrder = await overrideOrderLocation({
        orderId: id,
        toLocationId: body.overrideLocationId,
        actorUserId: admin.id,
        reason: body.reason || "Admin branch reassignment",
      });
    }

    if (body.toStatus) {
      updatedOrder = await transitionOrderStatus({
        orderId: id,
        toStatus: body.toStatus,
        actorUserId: admin.id,
        actorRole: admin.role,
        note: body.note || body.reason,
      });
    }

    if (!updatedOrder) {
      throw new ApiError(400, "NO_ACTION", "Provide toStatus or overrideLocationId.");
    }

    return ok({ order: updatedOrder });
  } catch (err) {
    return handleApiError(err);
  }
}
