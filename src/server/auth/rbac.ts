import type { UserRole } from "@prisma/client";
import { getCurrentUser, type SessionUser } from "./session";

export const STAFF_ROLES: UserRole[] = [
  "ADMIN",
  "KITCHEN_MANAGER",
  "HEAD_BAKER",
  "PICKUP_COORDINATOR",
  "DELIVERY_DISPATCHER",
];

export class AuthError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError(401, "UNAUTHORIZED", "Authentication is required.");
  }
  return user;
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<SessionUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError(
      403,
      "FORBIDDEN",
      "You do not have permission to perform this action."
    );
  }
  return user;
}

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}
