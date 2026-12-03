import { NextRequest } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/rbac";
import { prisma } from "@/server/db/prisma";
import { ApiError, handleApiError, ok } from "@/server/http";

const contentMutationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("banner"),
    id: z.string().optional(),
    placement: z.string().min(2),
    title: z.string().min(2),
    subtitle: z.string().optional(),
    ctaLabel: z.string().optional(),
    ctaHref: z.string().optional(),
    imageUrl: z.string().optional(),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
  }),
  z.object({
    type: z.literal("pageBlock"),
    pageSlug: z.string().min(1),
    blockKey: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    mediaUrl: z.string().optional(),
  }),
  z.object({
    type: z.literal("testimonial"),
    id: z.string().optional(),
    authorName: z.string().min(2),
    authorRole: z.string().optional(),
    quote: z.string().min(5),
    rating: z.number().int().min(1).max(5).default(5),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
  }),
  z.object({
    type: z.literal("faq"),
    id: z.string().optional(),
    category: z.string().optional(),
    question: z.string().min(3),
    answer: z.string().min(3),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
  }),
  z.object({
    type: z.literal("inquiryStatus"),
    id: z.string().min(1),
    status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
  }),
]);

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const [banners, pageBlocks, testimonials, faqs, inquiries, subscribers] =
      await Promise.all([
        prisma.cmsBanner.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.cmsPageBlock.findMany(),
        prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.newsletterSubscriber.findMany({
          orderBy: { subscribedAt: "desc" },
        }),
      ]);
    return ok({ banners, pageBlocks, testimonials, faqs, inquiries, subscribers });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = contentMutationSchema.parse(await req.json());

    if (body.type === "banner") {
      const banner = body.id
        ? await prisma.cmsBanner.update({
            where: { id: body.id },
            data: {
              placement: body.placement,
              title: body.title,
              subtitle: body.subtitle ?? null,
              ctaLabel: body.ctaLabel ?? null,
              ctaHref: body.ctaHref ?? null,
              imageUrl: body.imageUrl ?? null,
              isActive: body.isActive,
              sortOrder: body.sortOrder,
            },
          })
        : await prisma.cmsBanner.create({
            data: {
              placement: body.placement,
              title: body.title,
              subtitle: body.subtitle ?? null,
              ctaLabel: body.ctaLabel ?? null,
              ctaHref: body.ctaHref ?? null,
              imageUrl: body.imageUrl ?? null,
              isActive: body.isActive,
              sortOrder: body.sortOrder,
            },
          });
      return ok({ banner });
    }

    if (body.type === "pageBlock") {
      const block = await prisma.cmsPageBlock.upsert({
        where: {
          pageSlug_blockKey: {
            pageSlug: body.pageSlug,
            blockKey: body.blockKey,
          },
        },
        update: {
          title: body.title,
          body: body.body,
          mediaUrl: body.mediaUrl ?? null,
        },
        create: {
          pageSlug: body.pageSlug,
          blockKey: body.blockKey,
          title: body.title,
          body: body.body,
          mediaUrl: body.mediaUrl ?? null,
        },
      });
      return ok({ block });
    }

    if (body.type === "testimonial") {
      const testimonial = body.id
        ? await prisma.testimonial.update({
            where: { id: body.id },
            data: {
              authorName: body.authorName,
              authorRole: body.authorRole ?? null,
              quote: body.quote,
              rating: body.rating,
              isPublished: body.isPublished,
              sortOrder: body.sortOrder,
            },
          })
        : await prisma.testimonial.create({
            data: {
              authorName: body.authorName,
              authorRole: body.authorRole ?? null,
              quote: body.quote,
              rating: body.rating,
              isPublished: body.isPublished,
              sortOrder: body.sortOrder,
            },
          });
      return ok({ testimonial });
    }

    if (body.type === "faq") {
      const faq = body.id
        ? await prisma.faqItem.update({
            where: { id: body.id },
            data: {
              category: body.category ?? null,
              question: body.question,
              answer: body.answer,
              isPublished: body.isPublished,
              sortOrder: body.sortOrder,
            },
          })
        : await prisma.faqItem.create({
            data: {
              category: body.category ?? null,
              question: body.question,
              answer: body.answer,
              isPublished: body.isPublished,
              sortOrder: body.sortOrder,
            },
          });
      return ok({ faq });
    }

    if (body.type === "inquiryStatus") {
      const inquiry = await prisma.contactInquiry.update({
        where: { id: body.id },
        data: { status: body.status },
      });
      return ok({ inquiry });
    }

    throw new ApiError(400, "UNSUPPORTED_TYPE", "Unsupported content type.");
  } catch (err) {
    return handleApiError(err);
  }
}
