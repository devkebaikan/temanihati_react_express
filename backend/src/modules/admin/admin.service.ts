import { ArticleStatus, TicketStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";

export const createOfficialArticleSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  excerpt: z.string().trim().min(10).max(300),
  content: z.string().trim().min(50).max(30000),
  coverUrl: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/") ||
        val.startsWith("http://") ||
        val.startsWith("https://"),
      "URL atau path gambar tidak valid",
    )
    .optional()
    .nullable(),
  tags: z.array(z.string().trim().max(40)).max(6).default([]),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let candidate = baseSlug || `artikel-${Date.now()}`;
  let counter = 1;
  while (true) {
    const existing = await prisma.article.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function getAdminStats() {
  const [
    totalMembers,
    pendingArticles,
    publishedArticles,
    totalCourses,
    totalEnrollments,
    totalEvents,
    paidTickets,
    pendingTickets,
    recentPendingArticles,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "MEMBER" } }),
    prisma.article.count({ where: { status: ArticleStatus.IN_REVIEW } }),
    prisma.article.count({ where: { status: ArticleStatus.PUBLISHED } }),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.event.count(),
    prisma.eventTicket.count({ where: { status: TicketStatus.PAID } }),
    prisma.eventTicket.count({ where: { status: TicketStatus.PENDING } }),
    prisma.article.findMany({
      where: { status: ArticleStatus.IN_REVIEW },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        updatedAt: true,
        author: {
          select: {
            email: true,
            profile: { select: { fullName: true } },
          },
        },
      },
    }),
  ]);

  return {
    kpis: {
      totalMembers,
      pendingArticles,
      publishedArticles,
      totalCourses,
      totalEnrollments,
      totalEvents,
      paidTickets,
      pendingTickets,
    },
    recentPendingArticles,
  };
}

export async function listAllArticlesForAdmin(statusFilter?: string) {
  const where: Record<string, unknown> = {};
  if (
    statusFilter &&
    Object.values(ArticleStatus).includes(statusFilter as ArticleStatus)
  ) {
    where.status = statusFilter;
  }

  return prisma.article.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          email: true,
          profile: { select: { fullName: true } },
        },
      },
    },
  });
}

export async function createOfficialArticle(
  authorId: string,
  rawInput: z.infer<typeof createOfficialArticleSchema>,
) {
  const input = createOfficialArticleSchema.parse(rawInput);
  const baseSlug = input.slug ? slugify(input.slug) : slugify(input.title);
  const uniqueSlug = await ensureUniqueSlug(baseSlug);

  if (!authorId) {
    throw new AppError("Admin tidak valid", 401);
  }

  return prisma.article.create({
    data: {
      authorId,
      title: input.title,
      slug: uniqueSlug,
      excerpt: input.excerpt,
      content: input.content,
      coverUrl: input.coverUrl || null,
      tags: input.tags,
      isOfficial: true,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date(),
    },
  });
}
