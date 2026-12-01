import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import { verifyAccessToken } from "../../utils/jwt";
import {
  completeLesson,
  enrollInCourse,
  getCourseBySlug,
  listMyCourses,
  listPublicCourses,
} from "./courses.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

function getOptionalUserId(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return undefined;
  try {
    const payload = verifyAccessToken(authHeader.slice(7).trim());
    return payload.sub;
  } catch {
    return undefined;
  }
}

export async function handleListPublic(req: Request, res: Response) {
  const filter =
    typeof req.query.filter === "string" ? req.query.filter : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const courses = await listPublicCourses({ filter, q });
  res.json({ success: true, data: { courses } });
}

export async function handleGetBySlug(req: Request, res: Response) {
  const slug = String(req.params.slug ?? "");
  const userId = getOptionalUserId(req);
  const course = await getCourseBySlug(slug, userId);
  res.json({ success: true, data: { course } });
}

export async function handleListMine(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const data = await listMyCourses(userId);
  res.json({ success: true, data });
}

export async function handleEnroll(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const courseId = String(req.params.id ?? "");
  const result = await enrollInCourse(userId, courseId, req.body);
  res.status(201).json({
    success: true,
    message: "Berhasil mendaftar kelas",
    data: result,
  });
}

export async function handleCompleteLesson(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const lessonId = String(req.params.lessonId ?? "");
  const result = await completeLesson(userId, lessonId);
  res.json({ success: true, data: result });
}
