import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

const schema = z.object({
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return ok({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = schema.parse(await req.json());
    const category = await prisma.category.create({
      data: {
        slug: body.slug,
        name: body.name,
        description: body.description ?? null,
        sortOrder: body.sortOrder ?? 0,
      },
    });
    return ok({ category }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
