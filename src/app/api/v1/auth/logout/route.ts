import { clearSessionCookie } from "@/server/auth/session";
import { handleApiError, ok } from "@/server/http";

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
