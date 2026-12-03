import { requireRole } from "@/server/auth/rbac";
import { expireUnpaidOrders } from "@/server/services/payment.service";
import { handleApiError, ok } from "@/server/http";

export async function POST() {
  try {
    await requireRole(["ADMIN"]);
    const result = await expireUnpaidOrders();
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
