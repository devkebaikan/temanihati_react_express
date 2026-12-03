import crypto from "crypto";
import {
  InvoiceStatus,
  InvoiceTargetType,
  TicketStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type { EnrollCourseInput } from "./courses.schema";

export async function listPublicCourses(params: {
  filter?: string;
  q?: string;
  limit?: number;
}) {
  const where: Record<string, unknown> = {
    isPublished: true,
  };

  if (params.filter === "free") {
    where.priceIdr = 0;
  } else if (params.filter === "paid") {
    where.priceIdr = { gt: 0 };
  }

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }

  const courses = await prisma.course.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: params.limit,
    include: {
      lessons: {
        select: {
          id: true,
          durationMinutes: true,
          materialType: true,
        },
      },
    },
  });

  return courses.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    description: c.description,
    thumbnailUrl: c.thumbnailUrl,
    priceIdr: c.priceIdr,
    lessonCount: c.lessons.length,
    totalDurationMinutes: c.lessons.reduce(
      (sum, l) => sum + l.durationMinutes,
      0,
    ),
  }));
}

export async function getCourseBySlug(slug: string, userId?: string) {
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!course || !course.isPublished) {
    throw new AppError("Kelas tidak ditemukan", 404);
  }

  let isEnrolled = false;
  let enrollmentStatus: TicketStatus | null = null;
  let invoice: {
    id: string;
    invoiceCode: string;
    status: InvoiceStatus;
    amountIdr: number;
    paymentProofUrl: string | null;
  } | null = null;
  let completedLessonIds = new Set<string>();
  let certificate: { certificateCode: string; issuedAt: Date } | null = null;

  if (userId) {
    const [enrollment, progresses, cert] = await Promise.all([
      prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
        include: {
          invoice: {
            select: {
              id: true,
              invoiceCode: true,
              status: true,
              amountIdr: true,
              paymentProofUrl: true,
            },
          },
        },
      }),
      prisma.lessonProgress.findMany({
        where: {
          userId,
          isCompleted: true,
          lesson: { courseId: course.id },
        },
        select: { lessonId: true },
      }),
      prisma.certificate.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
        select: { certificateCode: true, issuedAt: true },
      }),
    ]);

    if (enrollment) {
      enrollmentStatus = enrollment.status;
      isEnrolled = enrollment.status === TicketStatus.PAID;
      invoice = enrollment.invoice ?? null;
    }
    completedLessonIds = new Set(progresses.map((p) => p.lessonId));
    certificate = cert;
  }

  const lessons = course.lessons.map((l) => {
    const canView = isEnrolled || l.isFreePreview;
    const resolvedUrl = l.materialUrl || l.videoUrl || null;
    return {
      id: l.id,
      title: l.title,
      materialType: l.materialType,
      durationMinutes: l.durationMinutes,
      sortOrder: l.sortOrder,
      isFreePreview: l.isFreePreview,
      isLocked: !canView,
      isCompleted: completedLessonIds.has(l.id),
      content: canView ? l.content : null,
      materialUrl: canView ? resolvedUrl : null,
      videoUrl: canView ? resolvedUrl : null,
    };
  });

  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    priceIdr: course.priceIdr,
    isEnrolled,
    enrollmentStatus,
    invoice,
    certificate,
    lessons,
  };
}

export async function enrollInCourse(
  userId: string,
  courseId: string,
  input: EnrollCourseInput,
) {
  return prisma.$transaction(async (tx) => {
    const course = await tx.course.findUnique({
      where: { id: courseId },
    });

    if (!course || !course.isPublished) {
      throw new AppError("Kelas tidak ditemukan", 404);
    }

    const existing = await tx.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { invoice: true },
    });

    if (existing && existing.status === TicketStatus.PAID) {
      return {
        alreadyEnrolled: true,
        enrollment: existing,
        invoice: existing.invoice,
      };
    }

    if (
      existing &&
      existing.status === TicketStatus.PENDING &&
      existing.invoice &&
      existing.invoice.status !== InvoiceStatus.CANCELLED
    ) {
      return {
        alreadyEnrolled: false,
        enrollment: existing,
        invoice: existing.invoice,
      };
    }

    const isFree = course.priceIdr === 0;
    const nextStatus = isFree ? TicketStatus.PAID : TicketStatus.PENDING;

    const enrollment = existing
      ? await tx.enrollment.update({
          where: { id: existing.id },
          data: {
            participantName: input.participantName,
            participantEmail: input.participantEmail,
            participantWhatsapp: input.participantWhatsapp,
            participantCity: input.participantCity,
            participantAge: input.participantAge,
            notes: input.notes ?? null,
            status: nextStatus,
          },
        })
      : await tx.enrollment.create({
          data: {
            userId,
            courseId,
            participantName: input.participantName,
            participantEmail: input.participantEmail,
            participantWhatsapp: input.participantWhatsapp,
            participantCity: input.participantCity,
            participantAge: input.participantAge,
            notes: input.notes ?? null,
            status: nextStatus,
          },
        });

    if (isFree) {
      return {
        alreadyEnrolled: true,
        enrollment,
        invoice: null,
      };
    }

    const invoiceCode = `INV-CLS-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const invoice = await tx.invoice.create({
      data: {
        invoiceCode,
        userId,
        targetType: InvoiceTargetType.COURSE,
        courseId: course.id,
        enrollmentId: enrollment.id,
        itemTitle: course.title,
        participantName: input.participantName,
        participantEmail: input.participantEmail,
        participantWhatsapp: input.participantWhatsapp,
        amountIdr: course.priceIdr,
        status: InvoiceStatus.PENDING,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return {
      alreadyEnrolled: false,
      enrollment,
      invoice,
    };
  });
}

export async function completeLesson(userId: string, lessonId: string) {
  const lesson = await prisma.courseLesson.findUnique({
    where: { id: lessonId },
    include: {
      course: {
        include: {
          lessons: { select: { id: true } },
        },
      },
    },
  });

  if (!lesson) {
    throw new AppError("Materi tidak ditemukan", 404);
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.courseId } },
  });

  if (!enrollment || enrollment.status !== TicketStatus.PAID) {
    throw new AppError("Kamu belum terdaftar aktif di kelas ini", 403);
  }

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: {
      userId,
      lessonId,
      isCompleted: true,
      completedAt: new Date(),
    },
    update: {
      isCompleted: true,
      completedAt: new Date(),
    },
  });

  const totalLessons = lesson.course.lessons.length;
  const completedCount = await prisma.lessonProgress.count({
    where: {
      userId,
      isCompleted: true,
      lesson: { courseId: lesson.courseId },
    },
  });

  let certificate = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.courseId } },
  });

  if (!certificate && totalLessons > 0 && completedCount >= totalLessons) {
    const code = `TH-CERT-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
    certificate = await prisma.certificate.create({
      data: {
        userId,
        courseId: lesson.courseId,
        certificateCode: code,
      },
    });
  }

  return {
    completedCount,
    totalLessons,
    certificate,
  };
}

export async function listMyCourses(userId: string) {
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const [enrollments, progresses, certificates, settings, todayCompletedCount] =
    await Promise.all([
      prisma.enrollment.findMany({
        where: { userId, status: TicketStatus.PAID },
        orderBy: { enrolledAt: "desc" },
        include: {
          course: {
            include: {
              lessons: { select: { id: true, durationMinutes: true } },
            },
          },
        },
      }),
      prisma.lessonProgress.findMany({
        where: { userId, isCompleted: true },
        select: { lessonId: true },
      }),
      prisma.certificate.findMany({
        where: { userId },
        include: {
          course: { select: { title: true, slug: true } },
        },
        orderBy: { issuedAt: "desc" },
      }),
      prisma.userSettings.findUnique({
        where: { userId },
        select: { dailyLessonGoal: true },
      }),
      prisma.lessonProgress.count({
        where: {
          userId,
          isCompleted: true,
          completedAt: { gte: todayStart },
        },
      }),
    ]);

  const completedSet = new Set(progresses.map((p) => p.lessonId));

  const courses = enrollments.map((e) => {
    const totalLessons = e.course.lessons.length;
    const completedLessons = e.course.lessons.filter((l) =>
      completedSet.has(l.id),
    ).length;
    return {
      id: e.course.id,
      title: e.course.title,
      slug: e.course.slug,
      description: e.course.description,
      enrolledAt: e.enrolledAt,
      totalLessons,
      completedLessons,
      progressPct:
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0,
    };
  });

  return {
    courses,
    certificates,
    dailyLessonGoal: settings?.dailyLessonGoal ?? 1,
    todayCompletedCount,
  };
}
