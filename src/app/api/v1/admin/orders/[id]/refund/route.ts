import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { initiateRefund } from "@/server/services/payment.service";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  amountMinor: z.number().int().positive().optional(),
  reason: z.string().trim().min(2).max(300),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);
    const { id } = await context.params;
    const body = schema.parse(await req.json());

    const refund = await initiateRefund({
      orderId: id,
      amountMinor: body.amountMinor,
      reason: body.reason,
      initiatedById: admin.id,
    });

    return ok({ refund }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
