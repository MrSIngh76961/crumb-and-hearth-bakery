import { jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "ch_session";

function getAuthSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "crumb-and-hearth-local-dev-secret-2026"
      : "");
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is required.");
  }
  return new TextEncoder().encode(secret);
}

export async function verifySessionCookieJwtOnly(
  token: string
): Promise<{ userId: string; role: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
      return null;
    }
    return {
      userId: payload.sub,
      role: payload.role,
    };
  } catch {
    return null;
  }
}
