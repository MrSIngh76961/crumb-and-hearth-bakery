import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { expireUnpaidOrders } from "@/server/services/payment.service";
import { ApiError, handleApiError, ok } from "@/server/http";

function isAuthorizedCron(req: NextRequest): boolean {
  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret) {
    return false;
  }
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!token) return false;

  const expectedBuf = Buffer.from(expectedSecret, "utf8");
  const actualBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function POST(req: NextRequest) {
  try {
    if (!isAuthorizedCron(req)) {
      throw new ApiError(401, "UNAUTHORIZED_CRON", "Invalid or missing cron secret.");
    }

    const result = await expireUnpaidOrders();
    return ok({
      ok: true,
      expiredCount: result.expiredCount,
      executedAt: new Date().toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}
