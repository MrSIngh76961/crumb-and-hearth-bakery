import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  recipient: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  streetLine1: z.string().trim().min(3).max(200),
  streetLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  instructions: z.string().trim().max(300).optional(),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await requireRole(["CUSTOMER"]);
    if (!user.customerProfileId) {
      return ok({ addresses: [] });
    }
    const addresses = await prisma.customerAddress.findMany({
      where: { customerId: user.customerProfileId },
      orderBy: [{ isDefault: "desc" }, { label: "asc" }],
    });
    return ok({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["CUSTOMER"]);
    if (!user.customerProfileId) {
      throw new ApiError(400, "PROFILE_MISSING", "Customer profile missing.");
    }
    const body = addressSchema.parse(await req.json());

    const created = await prisma.$transaction(async (tx) => {
      if (body.isDefault) {
        await tx.customerAddress.updateMany({
          where: { customerId: user.customerProfileId! },
          data: { isDefault: false },
        });
      }
      return tx.customerAddress.create({
        data: {
          customerId: user.customerProfileId!,
          label: body.label,
          recipient: body.recipient,
          phone: body.phone,
          streetLine1: body.streetLine1,
          streetLine2: body.streetLine2 ?? null,
          city: body.city,
          state: body.state,
          postalCode: body.postalCode,
          instructions: body.instructions ?? null,
          isDefault: body.isDefault ?? false,
        },
      });
    });

    return ok({ address: created }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
