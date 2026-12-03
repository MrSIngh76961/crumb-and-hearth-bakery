import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const patchSchema = z.object({
  key: z.string().min(1).max(60),
  value: z.record(z.string(), z.unknown()),
});

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const settings = await prisma.storeSetting.findMany();
    return ok({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["ADMIN"]);
    const body = patchSchema.parse(await req.json());

    const setting = await prisma.storeSetting.upsert({
      where: { key: body.key },
      update: { value: body.value as object },
      create: { key: body.key, value: body.value as object },
    });

    await prisma.auditLog.create({
      data: {
        action: "STORE_SETTING_UPDATED",
        entityType: "StoreSetting",
        entityId: body.key,
        actorUserId: admin.id,
        actorRole: admin.role,
        metadata: body.value as object,
      },
    });

    return ok({ setting });
  } catch (err) {
    return handleApiError(err);
  }
}
