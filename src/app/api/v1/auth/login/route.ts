import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { verifyPassword } from "@/server/auth/password";
import {
  createDemoSessionCookie,
  createSession,
  setSessionCookie,
} from "@/server/auth/session";
import {
  findDemoUser,
  isDemoAuthMode,
  toDemoSessionUser,
} from "@/server/auth/demo-users";
import { isStaffRole } from "@/server/auth/rbac";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { ApiError, handleApiError, ok } from "@/server/http";

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
  portal: z.enum(["customer", "staff", "admin"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    enforceRateLimit({ key: `login:${ip}`, limit: 15, windowMs: 60_000 });

    const body = loginSchema.parse(await req.json());

    if (isDemoAuthMode()) {
      const demo = findDemoUser(body.email, body.password);
      if (!demo) {
        throw new ApiError(
          401,
          "INVALID_CREDENTIALS",
          "Invalid email or password."
        );
      }
      if (body.portal === "admin" && demo.role !== "ADMIN") {
        throw new ApiError(
          403,
          "PORTAL_FORBIDDEN",
          "This login is restricted to Admin accounts."
        );
      }
      if (body.portal === "staff" && !isStaffRole(demo.role)) {
        throw new ApiError(
          403,
          "PORTAL_FORBIDDEN",
          "This login is restricted to Crumb & Hearth staff accounts."
        );
      }
      if (body.portal === "customer" && demo.role !== "CUSTOMER") {
        throw new ApiError(
          403,
          "PORTAL_FORBIDDEN",
          "Please sign in through the Staff or Admin portal."
        );
      }
      const demoUser = toDemoSessionUser(demo);
      const { cookieValue, expiresAt } = await createDemoSessionCookie({
        user: demoUser,
        rememberMe: body.rememberMe ?? true,
      });
      await setSessionCookie(cookieValue, expiresAt);
      return ok({ user: demoUser, demoMode: true });
    }

    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: {
        customerProfile: { select: { id: true } },
        staffProfile: {
          include: { location: { select: { id: true, name: true } } },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new ApiError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      throw new ApiError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    if (body.portal === "admin" && user.role !== "ADMIN") {
      throw new ApiError(
        403,
        "PORTAL_FORBIDDEN",
        "This login is restricted to Admin accounts."
      );
    }
    if (body.portal === "staff" && !isStaffRole(user.role)) {
      throw new ApiError(
        403,
        "PORTAL_FORBIDDEN",
        "This login is restricted to Crumb & Hearth staff accounts."
      );
    }
    if (body.portal === "customer" && user.role !== "CUSTOMER") {
      throw new ApiError(
        403,
        "PORTAL_FORBIDDEN",
        "Please sign in through the Staff or Admin portal."
      );
    }

    const { cookieValue, expiresAt } = await createSession({
      userId: user.id,
      role: user.role,
      rememberMe: body.rememberMe ?? true,
      ipAddress: req.headers.get("x-forwarded-for"),
      userAgent: req.headers.get("user-agent"),
    });
    await setSessionCookie(cookieValue, expiresAt);

    return ok({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        customerProfileId: user.customerProfile?.id ?? null,
        staffProfileId: user.staffProfile?.id ?? null,
        locationId: user.staffProfile?.locationId ?? null,
        locationName: user.staffProfile?.location.name ?? null,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
