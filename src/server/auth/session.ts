import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/server/db/prisma";
import type { UserRole } from "@prisma/client";
import { isDemoAuthMode } from "./demo-users";

export const SESSION_COOKIE_NAME = "ch_session";

const DEFAULT_TTL_DAYS = Number(process.env.SESSION_TTL_DAYS ?? "7");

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

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  customerProfileId: string | null;
  staffProfileId: string | null;
  locationId: string | null;
  locationName: string | null;
  employeeId: string | null;
  shiftLabel: string | null;
  isOnDuty: boolean;
}

export async function createDemoSessionCookie(params: {
  user: SessionUser;
  rememberMe?: boolean;
}): Promise<{ cookieValue: string; expiresAt: Date }> {
  const ttlDays = params.rememberMe ? Math.max(DEFAULT_TTL_DAYS, 14) : 1;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  const jwt = await new SignJWT({
    sub: params.user.id,
    role: params.user.role,
    email: params.user.email,
    fullName: params.user.fullName,
    phone: params.user.phone,
    locationName: params.user.locationName,
    shiftLabel: params.user.shiftLabel,
    demo: true,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getAuthSecret());

  return { cookieValue: jwt, expiresAt };
}

export async function createSession(params: {
  userId: string;
  role: UserRole;
  rememberMe?: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ cookieValue: string; expiresAt: Date }> {
  const ttlDays = params.rememberMe ? Math.max(DEFAULT_TTL_DAYS, 14) : 1;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);

  await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      expiresAt,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
    },
  });

  const jwt = await new SignJWT({
    sub: params.userId,
    role: params.role,
    jti: rawToken,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getAuthSecret());

  return { cookieValue: jwt, expiresAt };
}

export async function setSessionCookie(
  cookieValue: string,
  expiresAt: Date
): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE_NAME)?.value;
  if (existing && !isDemoAuthMode()) {
    try {
      const { payload } = await jwtVerify(existing, getAuthSecret());
      if (typeof payload.jti === "string") {
        await prisma.session.deleteMany({
          where: { tokenHash: hashToken(payload.jti) },
        });
      }
    } catch {
      // Ignore invalid token or DB errors on logout
    }
  }
  store.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
      return null;
    }

    if (isDemoAuthMode() || payload.demo === true) {
      const role = payload.role as UserRole;
      return {
        id: payload.sub,
        email: String(payload.email || ""),
        fullName: String(payload.fullName || "Demo User"),
        phone: payload.phone ? String(payload.phone) : null,
        role,
        customerProfileId: role === "CUSTOMER" ? payload.sub : null,
        staffProfileId:
          role !== "CUSTOMER" && role !== "ADMIN" ? payload.sub : null,
        locationId:
          role !== "CUSTOMER" && role !== "ADMIN" ? "demo-loc-1" : null,
        locationName: payload.locationName ? String(payload.locationName) : null,
        employeeId: role !== "CUSTOMER" ? "DEMO" : null,
        shiftLabel: payload.shiftLabel ? String(payload.shiftLabel) : null,
        isOnDuty: true,
      };
    }

    if (typeof payload.jti !== "string") {
      return null;
    }

    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(payload.jti) },
      include: {
        user: {
          include: {
            customerProfile: { select: { id: true } },
            staffProfile: {
              include: {
                location: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
      return null;
    }

    const { user } = session;
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      customerProfileId: user.customerProfile?.id ?? null,
      staffProfileId: user.staffProfile?.id ?? null,
      locationId: user.staffProfile?.locationId ?? null,
      locationName: user.staffProfile?.location.name ?? null,
      employeeId: user.staffProfile?.employeeId ?? null,
      shiftLabel: user.staffProfile?.shiftLabel ?? null,
      isOnDuty: user.staffProfile?.isOnDuty ?? false,
    };
  } catch {
    return null;
  }
}

export async function verifySessionCookieJwtOnly(
  token: string
): Promise<{ userId: string; role: UserRole } | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
      return null;
    }
    return {
      userId: payload.sub,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}
