import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const promoSchema = z.object({
  code: z.string().trim().min(2).max(40).toUpperCase(),
  title: z.string().trim().min(2).max(120),
  description: z.string().max(300).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_DELIVERY"]),
  discountValue: z.number().int().min(0),
  minOrderMinor: z.number().int().min(0).default(0),
  maxDiscountMinor: z.number().int().positive().nullable().optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  locationId: z.string().nullable().optional(),
  applicableCategoryIds: z.array(z.string()).optional(),
  applicableProductIds: z.array(z.string()).optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  isActive: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const promotions = await prisma.promotion.findMany({
      orderBy: { startsAt: "desc" },
    });
    return ok({ promotions });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = promoSchema.parse(await req.json());
    const promotion = await prisma.promotion.create({
      data: {
        code: body.code,
        title: body.title,
        description: body.description ?? null,
        discountType: body.discountType,
        discountValue: body.discountValue,
        minOrderMinor: body.minOrderMinor,
        maxDiscountMinor: body.maxDiscountMinor ?? null,
        usageLimit: body.usageLimit ?? null,
        locationId: body.locationId ?? null,
        applicableCategoryIds: body.applicableCategoryIds ?? [],
        applicableProductIds: body.applicableProductIds ?? [],
        startsAt: new Date(body.startsAt),
        endsAt: new Date(body.endsAt),
        isActive: body.isActive,
      },
    });
    return ok({ promotion }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
