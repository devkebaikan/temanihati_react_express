import { ArticleStatus, StarSourceType } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type {
  CreateArticleInput,
  ReviewArticleInput,
  UpdateArticleInput,
} from "./articles.schema";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
  let candidate = baseSlug || `artikel-${Date.now()}`;
  let counter = 1;
  while (true) {
    const existing = await prisma.article.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function listPublicArticles(params: {
  source?: string;
  tag?: string;
  q?: string;
}) {
  const where: Record<string, unknown> = {
    status: ArticleStatus.PUBLISHED,
  };

  if (params.source === "official") {
    where.isOfficial = true;
  } else if (params.source === "community") {
    where.isOfficial = false;
  }

  if (params.tag) {
    where.tags = { has: params.tag };
  }

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { excerpt: { contains: params.q, mode: "insensitive" } },
    ];
  }

  return prisma.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    take: 30,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverUrl: true,
      tags: true,
      isOfficial: true,
      publishedAt: true,
      author: {
        select: {
          id: true,
          profile: {
            select: {
              fullName: true,
              authorSlug: true,
              isPublicAuthor: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });
}

export async function getPublicArticleBySlug(slug: string) {
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      author: {
        select: {
          id: true,
          profile: {
            select: {
              fullName: true,
              authorSlug: true,
              isPublicAuthor: true,
              bio: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  if (!article || article.status !== ArticleStatus.PUBLISHED) {
    throw new AppError("Artikel tidak ditemukan", 404);
  }

  return article;
}

export async function listMyArticles(userId: string) {
  const articles = await prisma.article.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: "desc" },
  });

  const counts = {
    DRAFT: 0,
    IN_REVIEW: 0,
    PUBLISHED: 0,
    NEEDS_REVISION: 0,
  };

  for (const a of articles) {
    counts[a.status]++;
  }

  return { articles, counts };
}

export async function createArticle(userId: string, input: CreateArticleInput) {
  const baseSlug = input.slug ? slugify(input.slug) : slugify(input.title);
  const uniqueSlug = await ensureUniqueSlug(baseSlug);

  return prisma.article.create({
    data: {
      authorId: userId,
      title: input.title,
      slug: uniqueSlug,
      excerpt: input.excerpt,
      content: input.content,
      coverUrl: input.coverUrl || null,
      tags: input.tags,
      status: input.status,
    },
  });
}

export async function updateArticle(
  userId: string,
  articleId: string,
  input: UpdateArticleInput,
) {
  const existing = await prisma.article.findFirst({
    where: { id: articleId, authorId: userId },
  });
  if (!existing) {
    throw new AppError("Artikel tidak ditemukan", 404);
  }

  let nextSlug = existing.slug;
  if (input.slug && input.slug !== existing.slug) {
    nextSlug = await ensureUniqueSlug(slugify(input.slug), articleId);
  }

  return prisma.article.update({
    where: { id: articleId },
    data: {
      title: input.title ?? undefined,
      slug: nextSlug,
      excerpt: input.excerpt ?? undefined,
      content: input.content ?? undefined,
      coverUrl:
        input.coverUrl === undefined ? undefined : input.coverUrl || null,
      tags: input.tags ?? undefined,
      status: input.status ?? undefined,
    },
  });
}

export async function deleteArticle(userId: string, articleId: string) {
  const existing = await prisma.article.findFirst({
    where: { id: articleId, authorId: userId },
  });
  if (!existing) {
    throw new AppError("Artikel tidak ditemukan", 404);
  }
  await prisma.article.delete({ where: { id: articleId } });
}

export async function reviewArticle(
  articleId: string,
  input: ReviewArticleInput,
) {
  const existing = await prisma.article.findUnique({
    where: { id: articleId },
  });
  if (!existing) {
    throw new AppError("Artikel tidak ditemukan", 404);
  }

  const now = new Date();
  const updated = await prisma.article.update({
    where: { id: articleId },
    data: {
      status: input.decision,
      reviewerNote: input.reviewerNote || null,
      publishedAt:
        input.decision === ArticleStatus.PUBLISHED
          ? existing.publishedAt ?? now
          : existing.publishedAt,
    },
  });

  let starAwarded = false;
  if (input.decision === ArticleStatus.PUBLISHED) {
    const referenceId = `ARTICLE_PUB_${articleId}`;
    const existingStar = await prisma.starLedger.findUnique({
      where: { referenceId },
    });
    if (!existingStar) {
      await prisma.starLedger.create({
        data: {
          userId: existing.authorId,
          amount: 10,
          sourceType: StarSourceType.ARTICLE_PUBLISHED,
          referenceId,
          monthKey: now.toISOString().slice(0, 7),
        },
      });
      starAwarded = true;
    }
  }

  return { article: updated, starAwarded };
}
