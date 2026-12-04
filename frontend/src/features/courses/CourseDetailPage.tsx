import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Certificate,
  Check,
  CheckCircle,
  FilePdf,
  LockSimple,
  PlayCircle,
  Receipt,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { ImageLightbox } from '../../components/ui/ImageLightbox';
import { ShareButton } from '../../components/ui/ShareModal';
import {
  toGoogleDrivePreviewUrl,
  toYouTubeEmbedUrl,
} from '../../lib/mediaUrl';
import { useAuthStore } from '../../stores/authStore';
import { completeLessonApi, fetchCourseBySlug } from './coursesApi';

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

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

  const completeMutation = useMutation({
    mutationFn: (lessonId: string) => completeLessonApi(lessonId),
    onSuccess: (res) => {
      if (res.data.certificate) {
        setFeedback(
          `MasyaAllah! Semua materi selesai. Sertifikat ${res.data.certificate.certificateCode} telah terbit.`,
        );
      } else {
        setFeedback('Materi ditandai selesai.');
      }
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="card text-sm text-[#6c5260]">Memuat materi kelas...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-sm text-[#6c5260]">Kelas tidak ditemukan.</p>
        <Link to="/courses" className="btn-secondary mt-4 inline-flex">
          Kembali ke Katalog Kelas
        </Link>
      </div>
    );
  }

  const activeLesson =
    course.lessons.find((l) => l.id === selectedLessonId) ?? course.lessons[0];

  const resolvedMaterialUrl =
    activeLesson?.materialUrl || activeLesson?.videoUrl || null;
  const youtubeEmbed =
    activeLesson?.materialType === 'VIDEO'
      ? toYouTubeEmbedUrl(resolvedMaterialUrl)
      : null;
  const gdrivePreview =
    activeLesson?.materialType === 'PDF'
      ? toGoogleDrivePreviewUrl(resolvedMaterialUrl)
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <SeoHead
        title={course.title}
        description={course.description.slice(0, 155)}
        image={course.thumbnailUrl}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.title,
          description: course.description,
          provider: { '@type': 'Organization', name: 'Temani Hati' },
        }}
      />
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6c5260] hover:text-[#2b1722]"
      >
        <ArrowLeft size={16} />
        Kembali ke Katalog Kelas
      </Link>

      {/* Course Header Card with Thumbnail Image */}
      <section className="card overflow-hidden !p-0 bg-petal-soft">
        {course.thumbnailUrl && (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="group relative block w-full overflow-hidden focus:outline-none"
            title="Klik untuk melihat gambar penuh"
          >
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-56 sm:h-72 w-full object-cover transition duration-300 group-hover:scale-[1.01] cursor-zoom-in"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              Klik untuk perbesar
            </span>
          </button>
        )}
        <div className="p-6 sm:p-8 grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="section-label !mb-0">
                {course.priceIdr === 0
                  ? 'Kelas Gratis'
                  : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
              </span>
              {course.isEnrolled && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <CheckCircle size={14} weight="fill" /> Sudah Terdaftar
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              {course.title}
            </h1>
            <p className="text-sm leading-relaxed text-[#6c5260] whitespace-pre-line">
              {course.description}
            </p>

            {course.certificate && (
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
                <Certificate size={16} weight="fill" />
                Sertifikat: {course.certificate.certificateCode}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 border border-rose-100 space-y-4">
            {course.isEnrolled ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <CheckCircle size={20} weight="fill" />
                  Sudah Terdaftar & Lunas
                </div>
                <p className="text-xs text-[#6c5260]">
                  Semua materi PDF dan Video sudah terbuka. Silakan pilih materi
                  di bawah untuk belajar.
                </p>
                <Link
                  to="/my-courses"
                  className="btn-secondary w-full justify-center text-xs"
                >
                  Lihat Progress di Kelas Saya
                </Link>
              </div>
            ) : course.enrollmentStatus === 'PENDING' && course.invoice ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm">
                  <Receipt size={20} weight="fill" />
                  Menunggu Pembayaran
                </div>
                <p className="text-xs text-[#6c5260]">
                  Invoice <strong>{course.invoice.invoiceCode}</strong> telah
                  dibuat. Selesaikan transfer dan unggah bukti pembayaran agar
                  materi kelas terbuka.
                </p>
                <Link
                  to={`/invoices/${course.invoice.id}`}
                  className="btn-primary w-full justify-center text-xs"
                >
                  Buka Invoice Pembayaran
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-[#6c5260]">Biaya Kelas</p>
                  <p className="text-2xl font-bold text-[#2b1722]">
                    {course.priceIdr === 0
                      ? 'Gratis'
                      : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
                  </p>
                </div>
                <p className="text-xs text-[#6c5260]">
                  {course.priceIdr === 0
                    ? 'Isi data diri singkat untuk langsung terdaftar di kelas ini.'
                    : 'Isi data diri pendaftaran untuk menerbitkan invoice pembayaran.'}
                </p>
                <Link
                  to={user ? `/courses/${course.slug}/register` : '/login'}
                  className="btn-primary w-full justify-center text-sm"
                >
                  {user ? (
                    <>
                      Daftar Kelas Sekarang <ArrowRight size={16} />
                    </>
                  ) : (
                    'Masuk untuk Mendaftar'
                  )}
                </Link>
              </div>
            )}

            <div className="border-t border-rose-100 pt-3">
              <ShareButton
                title={course.title}
                description="Ikuti kelas pembinaan di Temani Hati"
                label="Bagikan Kelas Ini"
                className="btn-secondary gap-6 flex items-center justify-center  w-full text-xs"
              />
            </div>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <aside className="card space-y-3 h-fit">
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Daftar Materi ({course.lessons.length})
          </h2>
          <div className="space-y-2">
            {course.lessons.map((lesson, idx) => {
              const isSelected = activeLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-rose-300 bg-rose-50/70'
                      : 'border-rose-100 bg-white hover:bg-rose-50/30'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-rose-500">
                      {lesson.isLocked ? (
                        <LockSimple size={16} />
                      ) : lesson.isCompleted ? (
                        <CheckCircle
                          size={16}
                          weight="fill"
                          className="text-emerald-600"
                        />
                      ) : lesson.materialType === 'PDF' ? (
                        <FilePdf size={16} weight="fill" />
                      ) : (
                        <PlayCircle size={16} weight="fill" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#2b1722]">
                        {idx + 1}. {lesson.title}
                      </p>
                      <p className="text-xs text-[#6c5260]">
                        {lesson.materialType === 'PDF'
                          ? 'Materi PDF (Google Drive)'
                          : 'Video (YouTube)'}{' '}
                        · {lesson.durationMinutes} menit
                        {lesson.isFreePreview ? ' · Preview Gratis' : ''}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="card lg:col-span-2 space-y-5">
          {!activeLesson ? (
            <p className="text-sm text-[#6c5260]">Belum ada materi di kelas ini.</p>
          ) : activeLesson.isLocked ? (
            <div className="rounded-2xl bg-[#fbf6f8] p-8 text-center space-y-3">
              <LockSimple size={36} className="mx-auto text-rose-400" />
              <h3 className="font-display text-xl font-semibold text-[#2b1722]">
                Materi Terkunci
              </h3>
              <p className="text-sm text-[#6c5260]">
                Selesaikan pendaftaran kelas terlebih dahulu untuk membuka materi{' '}
                <strong>{activeLesson.title}</strong>.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-rose-600">
                    {activeLesson.materialType === 'PDF'
                      ? 'Materi PDF'
                      : 'Materi Video'}
                  </span>
                  <h2 className="font-display text-2xl font-semibold text-[#2b1722]">
                    {activeLesson.title}
                  </h2>
                </div>
                {course.isEnrolled && !activeLesson.isCompleted && (
                  <button
                    type="button"
                    disabled={completeMutation.isPending}
                    onClick={() => completeMutation.mutate(activeLesson.id)}
                    className="btn-primary text-xs"
                  >
                    <Check size={14} weight="bold" />
                    {completeMutation.isPending
                      ? 'Menyimpan...'
                      : 'Tandai Selesai'}
                  </button>
                )}
                {activeLesson.isCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle size={14} weight="fill" /> Selesai
                  </span>
                )}
              </div>

              {activeLesson.materialType === 'VIDEO' && youtubeEmbed && (
                <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black border border-rose-100">
                  <iframe
                    src={youtubeEmbed}
                    title={activeLesson.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              {activeLesson.materialType === 'PDF' && gdrivePreview && (
                <div className="space-y-3">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-rose-100 bg-[#fbf6f8]">
                    <iframe
                      src={gdrivePreview}
                      title={activeLesson.title}
                      className="h-full w-full"
                      allow="autoplay"
                    />
                  </div>
                  {resolvedMaterialUrl && (
                    <a
                      href={resolvedMaterialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary inline-flex text-xs"
                    >
                      <ArrowSquareOut size={14} />
                      Buka PDF di Google Drive
                    </a>
                  )}
                </div>
              )}

              {activeLesson.content && (
                <div className="prose prose-rose max-w-none text-sm leading-relaxed text-[#4a3240] whitespace-pre-line">
                  {activeLesson.content}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ImageLightbox
        src={previewOpen ? course.thumbnailUrl : null}
        alt={course.title}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
