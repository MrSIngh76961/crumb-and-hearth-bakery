import { NextRequest } from "next/server";
import { prisma } from "@/server/db/prisma";
import { handleApiError, ok } from "@/server/http";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pageSlug = searchParams.get("page") || undefined;

    const [banners, pageBlocks, testimonials, faqs, settings] =
      await Promise.all([
        prisma.cmsBanner.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.cmsPageBlock.findMany({
          where: pageSlug ? { pageSlug } : undefined,
        }),
        prisma.testimonial.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.faqItem.findMany({
          where: { isPublished: true },
          orderBy: { sortOrder: "asc" },
        }),
        prisma.storeSetting.findMany({
          where: { key: { in: ["general", "navigation"] } },
        }),
      ]);

    return ok({ banners, pageBlocks, testimonials, faqs, settings });
  } catch (err) {
    return handleApiError(err);
  }
}
