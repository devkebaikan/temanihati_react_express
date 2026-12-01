import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string | null;
  priceIdr: number;
  priceStars: number | null;
  lessonCount: number;
  totalDurationMinutes: number;
}

export interface CourseLessonItem {
  id: string;
  title: string;
  durationMinutes: number;
  sortOrder: number;
  isFreePreview: boolean;
  isLocked: boolean;
  isCompleted: boolean;
  content: string | null;
  videoUrl: string | null;
}

export interface CourseDetail {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string | null;
  priceIdr: number;
  priceStars: number | null;
  isEnrolled: boolean;
  certificate: { certificateCode: string; issuedAt: string } | null;
  lessons: CourseLessonItem[];
}

export interface MyCourseItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  enrolledAt: string;
  totalLessons: number;
  completedLessons: number;
  progressPct: number;
}

export interface MyCoursesData {
  courses: MyCourseItem[];
  certificates: Array<{
    id: string;
    certificateCode: string;
    issuedAt: string;
    course: { title: string; slug: string };
  }>;
  dailyLessonGoal: number;
  todayCompletedCount: number;
}

export async function fetchPublicCourses(params: {
  filter?: string;
  q?: string;
}): Promise<CourseSummary[]> {
  const qs = new URLSearchParams();
  if (params.filter && params.filter !== 'all') qs.set('filter', params.filter);
  if (params.q) qs.set('q', params.q);
  const query = qs.toString();
  const res = await apiFetch<ApiResponse<{ courses: CourseSummary[] }>>(
    `/courses${query ? `?${query}` : ''}`,
  );
  return res.data.courses;
}

export async function fetchCourseBySlug(slug: string): Promise<CourseDetail> {
  const res = await apiFetch<ApiResponse<{ course: CourseDetail }>>(
    `/courses/${slug}`,
  );
  return res.data.course;
}

export async function fetchMyCourses(): Promise<MyCoursesData> {
  const res = await apiFetch<ApiResponse<MyCoursesData>>('/courses/mine');
  return res.data;
}

export async function enrollCourseApi(
  courseId: string,
  paymentMethod: 'FREE' | 'STARS',
) {
  return apiFetch<
    ApiResponse<{ enrollment: unknown; starsDeducted: number }>
  >(`/courses/${courseId}/enroll`, {
    method: 'POST',
    body: JSON.stringify({ paymentMethod }),
  });
}

export async function completeLessonApi(lessonId: string) {
  return apiFetch<
    ApiResponse<{
      completedCount: number;
      totalLessons: number;
      certificate: { certificateCode: string } | null;
    }>
  >(`/courses/lessons/${lessonId}/complete`, { method: 'POST' });
}
