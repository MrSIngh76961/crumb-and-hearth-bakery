import { ApiError } from "@/server/http";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export function enforceRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}) {
  const now = Date.now();
  const existing = buckets.get(params.key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(params.key, { count: 1, resetAt: now + params.windowMs });
    return;
  }

  if (existing.count >= params.limit) {
    throw new ApiError(
      429,
      "RATE_LIMIT_EXCEEDED",
      "Too many requests. Please wait a moment and try again."
    );
  }

  existing.count += 1;
}
