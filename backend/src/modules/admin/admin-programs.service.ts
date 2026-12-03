import { LessonMaterialType, TicketStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import { isGoogleDriveUrl, isYouTubeUrl } from "../../utils/media-url";

const imageUrlSchema = z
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
  .nullable();

export const adminCourseSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(160),
  slug: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(5000),
  thumbnailUrl: imageUrlSchema,
  priceIdr: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(false),
});

export const adminLessonSchema = z
  .object({
    title: z.string().trim().min(3, "Judul materi minimal 3 karakter").max(160),
    content: z.string().trim().max(20000).optional().nullable(),
    materialType: z.nativeEnum(LessonMaterialType).default(LessonMaterialType.VIDEO),
    materialUrl: z
      .string()
      .trim()
      .min(1, "URL materi wajib diisi")
      .max(500),
    durationMinutes: z.coerce.number().int().min(0).default(15),
    sortOrder: z.coerce.number().int().min(1).default(1),
    isFreePreview: z.boolean().default(false),
  })
  .superRefine((val, ctx) => {
    if (
      val.materialType === LessonMaterialType.VIDEO &&
      !isYouTubeUrl(val.materialUrl)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["materialUrl"],
        message: "Materi Video hanya boleh menggunakan URL YouTube",
      });
    }
    if (
      val.materialType === LessonMaterialType.PDF &&
      !isGoogleDriveUrl(val.materialUrl)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["materialUrl"],
        message: "Materi PDF hanya boleh menggunakan URL Google Drive",
      });
    }
  });

export const adminEventSchema = z.object({
  title: z.string().trim().min(3, "Judul kegiatan minimal 3 karakter").max(160),
  slug: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(5000),
  bannerUrl: imageUrlSchema,
  isOnline: z.boolean().default(false),
  location: z.string().trim().max(200).optional().nullable(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isPublished: z.boolean().default(false),
});

export const adminQuotaSchema = z.object({
  meetingPointName: z.string().trim().min(2).max(100),
  maxQuota: z.coerce.number().int().min(1),
  priceIdr: z.coerce.number().int().min(0).default(0),
});

export const adminTicketStatusSchema = z.object({
  status: z.nativeEnum(TicketStatus),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function uniqueCourseSlug(base: string, excludeId?: string): Promise<string> {
  let candidate = base || `kelas-${Date.now()}`;
  let idx = 1;
  while (true) {
    const found = await prisma.course.findFirst({
      where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base}-${idx++}`;
  }
}

async function uniqueEventSlug(base: string, excludeId?: string): Promise<string> {
  let candidate = base || `event-${Date.now()}`;
  let idx = 1;
  while (true) {
    const found = await prisma.event.findFirst({
      where: { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
      select: { id: true },
    });
    if (!found) return candidate;
    candidate = `${base}-${idx++}`;
  }
}

// ==========================================
// COURSES & LESSONS
// ==========================================

export async function listAdminCourses() {
  return prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      lessons: { orderBy: { sortOrder: "asc" } },
      _count: {
        select: { enrollments: true, certificates: true },
      },
    },
  });
}

export async function getAdminCourseById(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      lessons: { orderBy: { sortOrder: "asc" } },
      _count: {
        select: { enrollments: true, certificates: true },
      },
    },
  });
  if (!course) throw new AppError("Kelas tidak ditemukan", 404);
  return course;
}

export async function listCourseEnrollmentsForAdmin(courseId: string) {
  return prisma.enrollment.findMany({
    where: { courseId },
    orderBy: { enrolledAt: "desc" },
    include: {
      user: { select: { email: true } },
      invoice: { select: { id: true, invoiceCode: true, status: true } },
    },
  });
}

export async function createAdminCourse(raw: z.infer<typeof adminCourseSchema>) {
  const input = adminCourseSchema.parse(raw);
  const slug = await uniqueCourseSlug(slugify(input.slug || input.title));

  return prisma.course.create({
    data: {
      title: input.title,
      slug,
      description: input.description,
      thumbnailUrl: input.thumbnailUrl || null,
      priceIdr: input.priceIdr,
      isPublished: input.isPublished,
    },
  });
}

export async function updateAdminCourse(
  id: string,
  raw: Partial<z.infer<typeof adminCourseSchema>>,
) {
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) throw new AppError("Kelas tidak ditemukan", 404);

  const input = adminCourseSchema.partial().parse(raw);
  let nextSlug = existing.slug;
  if (input.slug && input.slug !== existing.slug) {
    nextSlug = await uniqueCourseSlug(slugify(input.slug), id);
  }

  return prisma.course.update({
    where: { id },
    data: {
      title: input.title ?? undefined,
      slug: nextSlug,
      description: input.description ?? undefined,
      thumbnailUrl:
        input.thumbnailUrl === undefined ? undefined : input.thumbnailUrl || null,
      priceIdr: input.priceIdr ?? undefined,
      isPublished: input.isPublished ?? undefined,
    },
  });
}

export async function deleteAdminCourse(id: string) {
  await prisma.course.delete({ where: { id } });
}

export async function createAdminLesson(
  courseId: string,
  raw: z.infer<typeof adminLessonSchema>,
) {
  const input = adminLessonSchema.parse(raw);
  return prisma.courseLesson.create({
    data: {
      courseId,
      title: input.title,
      content: input.content || null,
      materialType: input.materialType,
      materialUrl: input.materialUrl,
      videoUrl:
        input.materialType === LessonMaterialType.VIDEO
          ? input.materialUrl
          : null,
      durationMinutes: input.durationMinutes,
      sortOrder: input.sortOrder,
      isFreePreview: input.isFreePreview,
    },
  });
}

export async function updateAdminLesson(
  lessonId: string,
  raw: z.infer<typeof adminLessonSchema>,
) {
  const existing = await prisma.courseLesson.findUnique({
    where: { id: lessonId },
  });
  if (!existing) throw new AppError("Materi tidak ditemukan", 404);

  const input = adminLessonSchema.parse(raw);
  return prisma.courseLesson.update({
    where: { id: lessonId },
    data: {
      title: input.title,
      content: input.content || null,
      materialType: input.materialType,
      materialUrl: input.materialUrl,
      videoUrl:
        input.materialType === LessonMaterialType.VIDEO
          ? input.materialUrl
          : null,
      durationMinutes: input.durationMinutes,
      sortOrder: input.sortOrder,
      isFreePreview: input.isFreePreview,
    },
  });
}

export async function deleteAdminLesson(lessonId: string) {
  await prisma.courseLesson.delete({ where: { id: lessonId } });
}

// ==========================================
// EVENTS, QUOTAS & TICKETS
// ==========================================

export async function listAdminEvents() {
  return prisma.event.findMany({
    orderBy: { startDate: "asc" },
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
      _count: { select: { tickets: true } },
    },
  });
}

export async function getAdminEventById(id: string) {
  const ev = await prisma.event.findUnique({
    where: { id },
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
      _count: { select: { tickets: true } },
    },
  });
  if (!ev) throw new AppError("Kegiatan tidak ditemukan", 404);
  return ev;
}

export async function createAdminEvent(raw: z.infer<typeof adminEventSchema>) {
  const input = adminEventSchema.parse(raw);
  const slug = await uniqueEventSlug(slugify(input.slug || input.title));

  return prisma.event.create({
    data: {
      title: input.title,
      slug,
      description: input.description,
      bannerUrl: input.bannerUrl || null,
      isOnline: input.isOnline,
      location: input.location || null,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      isPublished: input.isPublished,
    },
  });
}

export async function updateAdminEvent(
  id: string,
  raw: Partial<z.infer<typeof adminEventSchema>>,
) {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) throw new AppError("Kegiatan tidak ditemukan", 404);

  const input = adminEventSchema.partial().parse(raw);
  return prisma.event.update({
    where: { id },
    data: {
      title: input.title ?? undefined,
      description: input.description ?? undefined,
      bannerUrl:
        input.bannerUrl === undefined ? undefined : input.bannerUrl || null,
      isOnline: input.isOnline ?? undefined,
      location: input.location === undefined ? undefined : input.location || null,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
      isPublished: input.isPublished ?? undefined,
    },
  });
}

export async function deleteAdminEvent(id: string) {
  await prisma.event.delete({ where: { id } });
}

export async function createAdminQuota(
  eventId: string,
  raw: z.infer<typeof adminQuotaSchema>,
) {
  const input = adminQuotaSchema.parse(raw);
  return prisma.eventQuota.create({
    data: {
      eventId,
      meetingPointName: input.meetingPointName,
      maxQuota: input.maxQuota,
      priceIdr: input.priceIdr,
    },
  });
}

export async function deleteAdminQuota(quotaId: string) {
  await prisma.eventQuota.delete({ where: { id: quotaId } });
}

export async function listEventTicketsForAdmin(eventId: string) {
  return prisma.eventTicket.findMany({
    where: { eventId },
    orderBy: { createdAt: "desc" },
    include: {
      quota: { select: { meetingPointName: true, priceIdr: true } },
      buyer: { select: { email: true } },
    },
  });
}

export async function updateTicketStatusForAdmin(
  ticketId: string,
  status: TicketStatus,
) {
  return prisma.eventTicket.update({
    where: { id: ticketId },
    data: { status },
  });
}
