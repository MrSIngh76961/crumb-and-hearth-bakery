import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    enforceRateLimit({ key: `newsletter:${ip}`, limit: 10, windowMs: 60_000 });

    const { email } = schema.parse(await req.json());
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { isSubscribed: true },
      create: { email, isSubscribed: true },
    });
    return ok({ subscriber }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
