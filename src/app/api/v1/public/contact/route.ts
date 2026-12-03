import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { enforceRateLimit } from "@/server/security/rate-limit";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(5).max(2000),
  locationId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    enforceRateLimit({ key: `contact:${ip}`, limit: 10, windowMs: 60_000 });

    const body = schema.parse(await req.json());
    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: body.name,
        email: body.email,
        phone: body.phone ?? null,
        subject: body.subject,
        message: body.message,
        locationId: body.locationId ?? null,
      },
    });
    return ok({ inquiry }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
