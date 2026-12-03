import { ArticleStatus, InvoiceStatus, TicketStatus } from "@prisma/client";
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

export const adminHomeModalSchema = z.object({
  isActive: z.boolean(),
  eventId: z.string().uuid().nullable().optional(),
  customBadge: z.string().trim().max(60).nullable().optional(),
  customCtaText: z.string().trim().max(60).nullable().optional(),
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
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalMembers,
    pendingArticles,
    publishedArticles,
    totalCourses,
    totalEnrollments,
    totalEvents,
    paidTickets,
    pendingTickets,
    waitingVerificationInvoices,
    pendingInvoices,
    paidInvoicesAgg,
    recentPendingArticles,
    recentInvoices,
    upcomingEventsRaw,
    enrollmentsRecent,
    ticketsRecent,
    paidInvoicesRecent,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "MEMBER" } }),
    prisma.article.count({ where: { status: ArticleStatus.IN_REVIEW } }),
    prisma.article.count({ where: { status: ArticleStatus.PUBLISHED } }),
    prisma.course.count(),
    prisma.enrollment.count({ where: { status: TicketStatus.PAID } }),
    prisma.event.count(),
    prisma.eventTicket.count({ where: { status: TicketStatus.PAID } }),
    prisma.eventTicket.count({ where: { status: TicketStatus.PENDING } }),
    prisma.invoice.count({
      where: { status: InvoiceStatus.WAITING_VERIFICATION },
    }),
    prisma.invoice.count({ where: { status: InvoiceStatus.PENDING } }),
    prisma.invoice.aggregate({
      where: { status: InvoiceStatus.PAID },
      _sum: { amountIdr: true },
    }),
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
    prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        invoiceCode: true,
        targetType: true,
        itemTitle: true,
        participantName: true,
        amountIdr: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.event.findMany({
      where: { startDate: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
      orderBy: { startDate: "asc" },
      take: 5,
      include: {
        quotas: {
          include: {
            _count: {
              select: {
                tickets: { where: { status: { not: TicketStatus.CANCELLED } } },
              },
            },
          },
        },
      },
    }),
    prisma.enrollment.findMany({
      where: { enrolledAt: { gte: sixMonthsAgo }, status: TicketStatus.PAID },
      select: { enrolledAt: true },
    }),
    prisma.eventTicket.findMany({
      where: { createdAt: { gte: sixMonthsAgo }, status: TicketStatus.PAID },
      select: { createdAt: true },
    }),
    prisma.invoice.findMany({
      where: { paidAt: { gte: sixMonthsAgo }, status: InvoiceStatus.PAID },
      select: { paidAt: true, amountIdr: true },
    }),
  ]);

  // Build 6-month chart buckets
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const buckets = new Map<
    string,
    { key: string; label: string; enrollments: number; tickets: number; revenueIdr: number }
  >();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, {
      key,
      label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
      enrollments: 0,
      tickets: 0,
      revenueIdr: 0,
    });
  }

  for (const e of enrollmentsRecent) {
    const k = `${e.enrolledAt.getFullYear()}-${String(e.enrolledAt.getMonth() + 1).padStart(2, "0")}`;
    const b = buckets.get(k);
    if (b) b.enrollments += 1;
  }
  for (const t of ticketsRecent) {
    const k = `${t.createdAt.getFullYear()}-${String(t.createdAt.getMonth() + 1).padStart(2, "0")}`;
    const b = buckets.get(k);
    if (b) b.tickets += 1;
  }
  for (const inv of paidInvoicesRecent) {
    if (!inv.paidAt) continue;
    const k = `${inv.paidAt.getFullYear()}-${String(inv.paidAt.getMonth() + 1).padStart(2, "0")}`;
    const b = buckets.get(k);
    if (b) b.revenueIdr += inv.amountIdr;
  }

  const upcomingEvents = upcomingEventsRaw.map((ev) => {
    const maxQuota = ev.quotas.reduce((s, q) => s + q.maxQuota, 0);
    const booked = ev.quotas.reduce((s, q) => s + q._count.tickets, 0);
    return {
      id: ev.id,
      title: ev.title,
      startDate: ev.startDate,
      isOnline: ev.isOnline,
      isPublished: ev.isPublished,
      maxQuota,
      booked,
      remainingQuota: Math.max(0, maxQuota - booked),
    };
  });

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
      waitingVerificationInvoices,
      pendingInvoices,
      totalRevenueIdr: paidInvoicesAgg._sum.amountIdr ?? 0,
    },
    monthlyChart: Array.from(buckets.values()),
    recentPendingArticles,
    recentInvoices,
    upcomingEvents,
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

export async function getArticleByIdForAdmin(id: string) {
  const article = await prisma.article.findUnique({
    where: { id },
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
  if (!article) throw new AppError("Artikel tidak ditemukan", 404);
  return article;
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

export async function updateOfficialArticle(
  id: string,
  rawInput: Partial<z.infer<typeof createOfficialArticleSchema>>,
) {
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) throw new AppError("Artikel tidak ditemukan", 404);

  const input = createOfficialArticleSchema.partial().parse(rawInput);
  return prisma.article.update({
    where: { id },
    data: {
      title: input.title ?? undefined,
      excerpt: input.excerpt ?? undefined,
      content: input.content ?? undefined,
      coverUrl:
        input.coverUrl === undefined ? undefined : input.coverUrl || null,
      tags: input.tags ?? undefined,
    },
  });
}

export async function getAdminHomeModal() {
  const modal = await prisma.homeEventModal.findUnique({
    where: { key: "home_event_modal" },
    include: {
      event: { select: { id: true, title: true, slug: true, isPublished: true } },
    },
  });
  return (
    modal ?? {
      key: "home_event_modal",
      isActive: false,
      eventId: null,
      customBadge: "Sedang Berlangsung",
      customCtaText: "Lihat Detail & Daftar",
      event: null,
    }
  );
}

export async function updateAdminHomeModal(
  rawInput: z.infer<typeof adminHomeModalSchema>,
) {
  const input = adminHomeModalSchema.parse(rawInput);
  if (input.isActive && !input.eventId) {
    throw new AppError(
      "Pilih event yang akan ditampilkan jika modal diaktifkan",
      400,
    );
  }

  return prisma.homeEventModal.upsert({
    where: { key: "home_event_modal" },
    create: {
      key: "home_event_modal",
      isActive: input.isActive,
      eventId: input.eventId ?? null,
      customBadge: input.customBadge || "Sedang Berlangsung",
      customCtaText: input.customCtaText || "Lihat Detail & Daftar",
    },
    update: {
      isActive: input.isActive,
      eventId: input.eventId ?? null,
      customBadge: input.customBadge || "Sedang Berlangsung",
      customCtaText: input.customCtaText || "Lihat Detail & Daftar",
    },
    include: {
      event: { select: { id: true, title: true, slug: true, isPublished: true } },
    },
  });
}
