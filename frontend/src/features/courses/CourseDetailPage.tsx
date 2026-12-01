import {
  ArrowLeft,
  Certificate,
  Check,
  CheckCircle,
  LockSimple,
  PlayCircle,
  Star,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  completeLessonApi,
  enrollCourseApi,
  fetchCourseBySlug,
} from './coursesApi';

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, accessToken, setSession } = useAuthStore();

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: course, isLoading } = useQuery({
    queryKey: ['courses', 'detail', slug, user?.id],
    queryFn: () => fetchCourseBySlug(slug || ''),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    if (course && course.lessons.length > 0 && !selectedLessonId) {
      const firstReadable =
        course.lessons.find((l) => !l.isLocked) ?? course.lessons[0];
      if (firstReadable) setSelectedLessonId(firstReadable.id);
    }
  }, [course, selectedLessonId]);

  const enrollMutation = useMutation({
    mutationFn: (method: 'FREE' | 'STARS') =>
      enrollCourseApi(course!.id, method),
    onSuccess: (res) => {
      if (res.data.starsDeducted > 0 && user && accessToken) {
        setSession(
          {
            ...user,
            starBalance: Math.max(
              0,
              (user.starBalance ?? 0) - res.data.starsDeducted,
            ),
          },
          accessToken,
        );
      }
      setFeedback('Alhamdulillah, kamu berhasil terdaftar di kelas ini!');
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  const completeMutation = useMutation({
    mutationFn: (lessonId: string) => completeLessonApi(lessonId),
    onSuccess: (res) => {
      if (res.data.certificate) {
        setFeedback(
          `Selamat! Kelas selesai 100% — Sertifikat ${res.data.certificate.certificateCode} telah diterbitkan.`,
        );
      }
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  if (isLoading || !course) {
    return (
      <div className="container-xl py-12">
        <div className="h-64 animate-pulse rounded-2xl border border-[#ebd9e0] bg-white" />
      </div>
    );
  }

  const activeLesson =
    course.lessons.find((l) => l.id === selectedLessonId) ?? course.lessons[0];

  const handleEnrollClick = (method: 'FREE' | 'STARS') => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/courses/${course.slug}`)}`);
      return;
    }
    enrollMutation.mutate(method);
  };

  return (
    <div className="container-xl py-8 sm:py-12 space-y-6">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#be416a] hover:underline"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Daftar Kelas</span>
      </Link>

      {/* Course Header */}
      <section className="card bg-petal-soft">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          {course.thumbnailUrl && (
            <div className="md:col-span-5 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md">
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full aspect-video object-cover"
              />
            </div>
          )}

          <div
            className={`${
              course.thumbnailUrl ? 'md:col-span-7' : 'md:col-span-12'
            } flex flex-col justify-between gap-4`}
          >
            <div>
              <span className="tag text-xs mb-3">
                {course.priceIdr === 0
                  ? 'Kelas Gratis'
                  : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
                {course.title}
              </h1>
              <p className="mt-2 text-sm text-[#6c5260] leading-relaxed">
                {course.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {course.isEnrolled ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-5 py-2.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle size={16} weight="fill" />
                  <span>Sudah Terdaftar</span>
                </span>
              ) : course.priceIdr === 0 ? (
                <button
                  type="button"
                  disabled={enrollMutation.isPending}
                  onClick={() => handleEnrollClick('FREE')}
                  className="btn-primary text-xs px-6 py-3"
                >
                  {enrollMutation.isPending
                    ? 'Mendaftar...'
                    : 'Daftar Kelas Gratis'}
                </button>
              ) : (
                course.priceStars && (
                  <button
                    type="button"
                    disabled={enrollMutation.isPending}
                    onClick={() => handleEnrollClick('STARS')}
                    className="btn-primary text-xs px-6 py-3"
                  >
                    <Star size={16} weight="fill" />
                    <span>
                      {enrollMutation.isPending
                        ? 'Memproses...'
                        : `Tukar dengan ${course.priceStars} Bintang`}
                    </span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {course.certificate && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs font-medium text-emerald-800">
            <Certificate size={20} weight="fill" className="text-emerald-600" />
            <span>
              Sertifikat Kelulusan Terbit:{' '}
              <strong>{course.certificate.certificateCode}</strong>
            </span>
          </div>
        )}

        {feedback && (
          <div className="mt-4 rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3 text-xs font-medium text-[#982d50]">
            {feedback}
          </div>
        )}
      </section>

      {/* Syllabus & Lesson Viewer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4 space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-[#2b1722] mb-2">
            Daftar Materi ({course.lessons.length})
          </h2>
          {course.lessons.map((lesson) => {
            const isSelected = activeLesson?.id === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedLessonId(lesson.id)}
                className={`w-full text-left rounded-2xl border p-3.5 transition-all ${
                  isSelected
                    ? 'border-[#be416a] bg-[#f6ede9]'
                    : 'border-[#ebd9e0] bg-white hover:border-[#be416a]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-[#be416a]">
                      {lesson.isLocked ? (
                        <LockSimple size={16} />
                      ) : lesson.isCompleted ? (
                        <CheckCircle size={16} weight="fill" className="text-emerald-600" />
                      ) : (
                        <PlayCircle size={16} />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#2b1722]">
                        {lesson.title}
                      </p>
                      <p className="text-[11px] text-[#6c5260] mt-0.5">
                        {lesson.durationMinutes} menit
                        {lesson.isFreePreview && !course.isEnrolled
                          ? ' · Pratinjau Gratis'
                          : ''}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-8">
          {activeLesson && (
            <div className="card h-full flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ebd9e0]/60">
                  <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                    {activeLesson.title}
                  </h2>
                  {activeLesson.isFreePreview && !course.isEnrolled && (
                    <span className="tag text-[11px]">Pratinjau Gratis</span>
                  )}
                </div>

                {activeLesson.isLocked ? (
                  <div className="py-12 text-center space-y-3">
                    <LockSimple size={32} className="mx-auto text-[#be416a]" />
                    <p className="text-sm text-[#6c5260]">
                      Materi ini terkunci. Daftar kelas terlebih dahulu untuk
                      membuka seluruh sesi.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 text-sm leading-relaxed text-[#2b1722] whitespace-pre-line">
                    {activeLesson.content}
                  </div>
                )}
              </div>

              {course.isEnrolled && !activeLesson.isLocked && (
                <div className="mt-6 pt-4 border-t border-[#ebd9e0]/60 flex justify-end">
                  <button
                    type="button"
                    disabled={
                      activeLesson.isCompleted || completeMutation.isPending
                    }
                    onClick={() => completeMutation.mutate(activeLesson.id)}
                    className={
                      activeLesson.isCompleted
                        ? 'btn-outline text-xs !border-emerald-300 !text-emerald-700'
                        : 'btn-primary text-xs'
                    }
                  >
                    <Check size={15} weight="bold" />
                    <span>
                      {activeLesson.isCompleted
                        ? 'Materi Selesai'
                        : 'Tandai Materi Selesai'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
