import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const createLocationSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(180).optional(),
  address: z.string().trim().min(3),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  postalCode: z.string().trim().min(3),
  phone: z.string().trim().min(6),
  email: z.string().trim().email(),
  openingHours: z.any().optional(),
  acceptsPickup: z.boolean().optional(),
  acceptsDelivery: z.boolean().optional(),
});

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const locations = await prisma.bakeryLocation.findMany({
      include: {
        deliveryZones: true,
        slots: true,
        _count: { select: { orders: true, staffMembers: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    return ok({ locations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = createLocationSchema.parse(await req.json());
    const location = await prisma.bakeryLocation.create({
      data: {
        slug: body.slug,
        name: body.name,
        subtitle: body.subtitle ?? null,
        address: body.address,
        city: body.city,
        state: body.state,
        postalCode: body.postalCode,
        phone: body.phone,
        email: body.email,
        openingHours: body.openingHours ?? [
          { days: "Mon – Sun", time: "7:30 AM – 7:00 PM" },
        ],
        acceptsPickup: body.acceptsPickup ?? true,
        acceptsDelivery: body.acceptsDelivery ?? true,
      },
    });
    return ok({ location }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
