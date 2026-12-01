import crypto from "crypto";
import { StarSourceType } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type { EnrollCourseInput } from "./courses.schema";

export async function listPublicCourses(params: {
  filter?: string;
  q?: string;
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
    include: {
      lessons: {
        select: {
          id: true,
          durationMinutes: true,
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
    priceStars: c.priceStars,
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
  let completedLessonIds = new Set<string>();
  let certificate: { certificateCode: string; issuedAt: Date } | null = null;

  if (userId) {
    const [enrollment, progresses, cert] = await Promise.all([
      prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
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

    isEnrolled = Boolean(enrollment);
    completedLessonIds = new Set(progresses.map((p) => p.lessonId));
    certificate = cert;
  }

  const lessons = course.lessons.map((l) => {
    const canView = isEnrolled || l.isFreePreview;
    return {
      id: l.id,
      title: l.title,
      durationMinutes: l.durationMinutes,
      sortOrder: l.sortOrder,
      isFreePreview: l.isFreePreview,
      isLocked: !canView,
      isCompleted: completedLessonIds.has(l.id),
      content: canView ? l.content : null,
      videoUrl: canView ? l.videoUrl : null,
    };
  });

  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    priceIdr: course.priceIdr,
    priceStars: course.priceStars,
    isEnrolled,
    certificate,
    lessons,
  };
}

export async function enrollInCourse(
  userId: string,
  courseId: string,
  input: EnrollCourseInput,
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course || !course.isPublished) {
    throw new AppError("Kelas tidak ditemukan", 404);
  }

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) {
    return { enrollment: existing, starsDeducted: 0 };
  }

  if (course.priceIdr === 0) {
    const enrollment = await prisma.enrollment.create({
      data: { userId, courseId },
    });
    return { enrollment, starsDeducted: 0 };
  }

  if (input.paymentMethod === "STARS") {
    if (!course.priceStars || course.priceStars <= 0) {
      throw new AppError("Kelas ini belum mendukung penukaran dengan Bintang", 400);
    }

    const priceStars = course.priceStars;
    const referenceId = `REDEEM_COURSE_${courseId}_${userId}`;

    const enrollment = await prisma.$transaction(async (tx) => {
      const starSummary = await tx.starLedger.aggregate({
        where: { userId },
        _sum: { amount: true },
      });
      const currentBalance = starSummary._sum.amount ?? 0;

      if (currentBalance < priceStars) {
        throw new AppError(
          `Saldo Bintang tidak mencukupi (butuh ${priceStars}, saldo kamu ${currentBalance})`,
          400,
        );
      }

      await tx.starLedger.create({
        data: {
          userId,
          amount: -priceStars,
          sourceType: StarSourceType.REDEEM_COURSE,
          referenceId,
          monthKey: new Date().toISOString().slice(0, 7),
        },
      });

      return tx.enrollment.create({
        data: { userId, courseId },
      });
    });

    return { enrollment, starsDeducted: priceStars };
  }

  throw new AppError(
    "Kelas berbayar membutuhkan penukaran Bintang atau pembayaran",
    400,
  );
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

  if (!enrollment) {
    throw new AppError("Kamu belum terdaftar di kelas ini", 403);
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
        where: { userId },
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
