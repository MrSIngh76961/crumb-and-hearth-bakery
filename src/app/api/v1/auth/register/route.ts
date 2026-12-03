import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import {
  createDemoSessionCookie,
  createSession,
  setSessionCookie,
} from "@/server/auth/session";
import { isDemoAuthMode } from "@/server/auth/demo-users";
import { ApiError, handleApiError, ok } from "@/server/http";

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(6).max(30).optional(),
  password: z.string().min(6).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = registerSchema.parse(await req.json());

    if (isDemoAuthMode()) {
      const demoId = `demo-cust-${Date.now()}`;
      const demoUser = {
        id: demoId,
        email: body.email,
        fullName: body.fullName,
        phone: body.phone ?? null,
        role: "CUSTOMER" as const,
        customerProfileId: demoId,
        staffProfileId: null,
        locationId: null,
        locationName: null,
        employeeId: null,
        shiftLabel: null,
        isOnDuty: false,
      };
      const { cookieValue, expiresAt } = await createDemoSessionCookie({
        user: demoUser,
        rememberMe: true,
      });
      await setSessionCookie(cookieValue, expiresAt);
      return ok({ user: demoUser, demoMode: true }, 201);
    }

    const existing = await prisma.user.findUnique({
      where: { email: body.email },
    });
    if (existing) {
      throw new ApiError(
        409,
        "EMAIL_EXISTS",
        "An account with this email already exists."
      );
    }

    const passwordHash = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        fullName: body.fullName,
        phone: body.phone ?? null,
        passwordHash,
        role: "CUSTOMER",
        customerProfile: {
          create: {},
        },
      },
      include: {
        customerProfile: true,
      },
    });

    const { cookieValue, expiresAt } = await createSession({
      userId: user.id,
      role: user.role,
      rememberMe: true,
      ipAddress: req.headers.get("x-forwarded-for"),
      userAgent: req.headers.get("user-agent"),
    });
    await setSessionCookie(cookieValue, expiresAt);

    return ok(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          role: user.role,
          customerProfileId: user.customerProfile?.id ?? null,
        },
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
