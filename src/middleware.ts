import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionCookieJwtOnly,
} from "@/server/auth/edge-jwt";

const STAFF_ROLES = new Set([
  "ADMIN",
  "KITCHEN_MANAGER",
  "HEAD_BAKER",
  "PICKUP_COORDINATOR",
  "DELIVERY_DISPATCHER",
]);

const PUBLIC_ACCOUNT_ROUTES = new Set([
  "/account/login",
  "/account/register",
  "/account/forgot-password",
]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAccount = pathname.startsWith("/account");
  const isStaff = pathname.startsWith("/staff");
  const isAdmin = pathname.startsWith("/admin");

  if (!isAccount && !isStaff && !isAdmin) {
    return NextResponse.next();
  }

  if (
    PUBLIC_ACCOUNT_ROUTES.has(pathname) ||
    pathname === "/staff/login" ||
    pathname === "/admin/login"
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionCookieJwtOnly(token) : null;

  if (isAccount) {
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.redirect(new URL("/account/login", req.url));
    }
    return NextResponse.next();
  }

  if (isStaff) {
    if (!session || !STAFF_ROLES.has(session.role)) {
      return NextResponse.redirect(new URL("/staff/login", req.url));
    }
    return NextResponse.next();
  }

  if (isAdmin) {
    if (!session || session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/staff/:path*", "/admin/:path*"],
};
