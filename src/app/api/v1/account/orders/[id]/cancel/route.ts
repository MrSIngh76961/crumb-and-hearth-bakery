import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { transitionOrderStatus } from "@/server/services/order.service";
import { handleApiError, ok } from "@/server/http";

const cancelSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    const { id } = await context.params;
    const body = cancelSchema.parse(await req.json().catch(() => ({})));

    const order = await transitionOrderStatus({
      orderId: id,
      toStatus: "CANCELLED",
      actorUserId: user.id,
      actorRole: user.role,
      customerProfileId: user.customerProfileId,
      note: body.reason || "Cancelled by customer",
    });

    return ok({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
