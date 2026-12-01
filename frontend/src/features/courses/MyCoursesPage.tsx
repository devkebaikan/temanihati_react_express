import {
  Certificate,
  Flame,
  GraduationCap,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { updateSettingsApi } from '../profile/profileApi';
import { fetchMyCourses } from './coursesApi';

const GOAL_OPTIONS = [1, 2, 3, 5, 10];

export function MyCoursesPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['courses', 'mine'],
    queryFn: fetchMyCourses,
  });

  const goalMutation = useMutation({
    mutationFn: (dailyLessonGoal: number) =>
      updateSettingsApi({ dailyLessonGoal }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['courses', 'mine'] });
    },
  });

  if (isLoading || !data) {
    return <div className="card text-sm text-[#6c5260]">Memuat kelas saya...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Progres Belajar</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Kelas Saya
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Hari ini selesai {data.todayCompletedCount} dari target{' '}
              {data.dailyLessonGoal} materi/hari.
            </p>
          </div>

          <Link to="/courses" className="btn-outline text-xs px-4 py-2">
            Jelajahi Katalog Kelas
          </Link>
        </div>

        {/* Daily Goal Selector */}
        <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-[#ebd9e0]/60">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6c5260]">
            <Flame size={15} weight="fill" className="text-[#be416a]" />
            Target harian:
          </span>
          {GOAL_OPTIONS.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => goalMutation.mutate(goal)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                data.dailyLessonGoal === goal
                  ? 'border-[#be416a] bg-[#be416a] text-white'
                  : 'border-[#ebd9e0] bg-white text-[#6c5260]'
              }`}
            >
              {goal} materi
            </button>
          ))}
        </div>
      </section>

      {/* Enrolled Courses */}
      {data.courses.length === 0 ? (
        <div className="card text-center text-sm text-[#6c5260]">
          Kamu belum mendaftar kelas apa pun.{' '}
          <Link to="/courses" className="font-semibold text-[#be416a] underline">
            Lihat katalog kelas
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {data.courses.map((c) => (
            <Link
              key={c.id}
              to={`/courses/${c.slug}`}
              className="card card-hover flex flex-col justify-between no-underline"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="feature-icon !w-10 !h-10 !rounded-xl">
                    <GraduationCap size={20} />
                  </span>
                  <span className="tag text-xs">{c.progressPct}% Selesai</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                  {c.title}
                </h2>
                <p className="mt-1 text-xs text-[#6c5260]">
                  {c.completedLessons} dari {c.totalLessons} materi selesai
                </p>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#f6ede9]">
                <div
                  className="h-full rounded-full bg-[#be416a] transition-all"
                  style={{ width: `${c.progressPct}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Certificates */}
      <section className="card">
        <div className="flex items-center gap-2 mb-4">
          <Certificate size={20} className="text-[#be416a]" />
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Sertifikat Saya ({data.certificates.length})
          </h2>
        </div>

        {data.certificates.length === 0 ? (
          <p className="text-sm text-[#6c5260]">
            Selesaikan 100% materi kelas untuk mendapatkan sertifikat kelulusan.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.certificates.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4"
              >
                <p className="font-display text-base font-semibold text-[#2b1722]">
                  {cert.course.title}
                </p>
                <p className="mt-1 text-xs font-mono text-[#be416a]">
                  {cert.certificateCode}
                </p>
                <p className="mt-1 text-[11px] text-[#6c5260]">
                  Terbit:{' '}
                  {new Date(cert.issuedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
