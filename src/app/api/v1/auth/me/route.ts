import { getCurrentUser } from "@/server/auth/session";
import { handleApiError, ok } from "@/server/http";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return ok({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
