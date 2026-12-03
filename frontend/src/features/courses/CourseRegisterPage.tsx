import {
  ArrowLeft,
  CheckCircle,
  Receipt,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { enrollCourseApi, fetchCourseBySlug } from './coursesApi';

export function CourseRegisterPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [participantName, setParticipantName] = useState(
    user?.profile?.fullName ?? '',
  );
  const [participantEmail, setParticipantEmail] = useState(user?.email ?? '');
  const [participantWhatsapp, setParticipantWhatsapp] = useState('');
  const [participantCity, setParticipantCity] = useState('');
  const [participantAge, setParticipantAge] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justEnrolledFree, setJustEnrolledFree] = useState(false);

  useEffect(() => {
    if (user) {
      setParticipantName((prev) => prev || user.profile?.fullName || '');
      setParticipantEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const { data: course, isLoading } = useQuery({
    queryKey: ['courses', 'detail', slug, user?.id],
    queryFn: () => fetchCourseBySlug(slug || ''),
    enabled: Boolean(slug),
  });

  const enrollMutation = useMutation({
    mutationFn: () =>
      enrollCourseApi(course!.id, {
        participantName,
        participantEmail,
        participantWhatsapp,
        participantCity,
        participantAge: Number(participantAge),
        notes: notes.trim() || undefined,
      }),
    onSuccess: (res) => {
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
      if (res.data.alreadyEnrolled) {
        setJustEnrolledFree(true);
      } else if (res.data.invoice) {
        navigate(`/invoices/${res.data.invoice.id}`);
      }
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="card text-sm text-[#6c5260]">Memuat halaman pendaftaran...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-sm text-[#6c5260]">Kelas tidak ditemukan.</p>
        <Link to="/courses" className="btn-secondary mt-4 inline-flex">
          Kembali ke Katalog Kelas
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        to={`/courses/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6c5260] hover:text-[#2b1722]"
      >
        <ArrowLeft size={16} />
        Kembali ke Detail Kelas
      </Link>

      {/* Course Mini Header with Image */}
      <section className="card flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {course.thumbnailUrl && (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-24 w-full sm:w-36 rounded-xl object-cover border border-rose-100 shrink-0"
          />
        )}
        <div className="space-y-1">
          <span className="section-label !mb-0">
            {course.priceIdr === 0
              ? 'Kelas Gratis'
              : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#2b1722]">
            {course.title}
          </h1>
          <p className="text-xs text-[#6c5260]">
            {course.lessons.length} materi pembelajaran
          </p>
        </div>
      </section>

      <section className="card">
        {course.isEnrolled || justEnrolledFree ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
            <CheckCircle
              size={40}
              weight="fill"
              className="mx-auto text-emerald-600"
            />
            <h2 className="font-display text-2xl font-semibold text-[#2b1722]">
              Sudah Terdaftar!
            </h2>
            <p className="text-sm text-[#4a3240]">
              Alhamdulillah, kamu sudah terdaftar dan memiliki akses penuh ke
              seluruh materi kelas ini.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link to={`/courses/${course.slug}`} className="btn-primary">
                Mulai Belajar Sekarang
              </Link>
              <Link to="/my-courses" className="btn-secondary">
                Lihat Kelas Saya
              </Link>
            </div>
          </div>
        ) : course.enrollmentStatus === 'PENDING' && course.invoice ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-center space-y-3">
            <Receipt size={38} weight="fill" className="mx-auto text-amber-700" />
            <h2 className="font-display text-xl font-semibold text-[#2b1722]">
              Pendaftaran Menunggu Pembayaran
            </h2>
            <p className="text-sm text-[#4a3240]">
              Kamu sudah membuat invoice{' '}
              <strong>{course.invoice.invoiceCode}</strong> untuk kelas ini.
              Silakan selesaikan pembayaran dan unggah bukti transfer.
            </p>
            <Link
              to={`/invoices/${course.invoice.id}`}
              className="btn-primary inline-flex"
            >
              Buka Halaman Invoice
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErrorMsg(null);
              enrollMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                Form Pendaftaran Kelas
              </h2>
              <p className="text-xs text-[#6c5260]">
                {course.priceIdr === 0
                  ? 'Kelas gratis — lengkapi data diri untuk langsung terdaftar.'
                  : 'Lengkapi data diri untuk menerbitkan invoice pembayaran.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  className="input-field"
                  placeholder="Nama lengkap"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={participantEmail}
                  onChange={(e) => setParticipantEmail(e.target.value)}
                  className="input-field"
                  placeholder="email@contoh.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  No. WhatsApp
                </label>
                <input
                  type="text"
                  required
                  value={participantWhatsapp}
                  onChange={(e) => setParticipantWhatsapp(e.target.value)}
                  className="input-field"
                  placeholder="0812xxxx"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Kota Domisili
                </label>
                <input
                  type="text"
                  required
                  value={participantCity}
                  onChange={(e) => setParticipantCity(e.target.value)}
                  className="input-field"
                  placeholder="Jakarta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Usia
                </label>
                <input
                  type="number"
                  required
                  min={10}
                  max={100}
                  value={participantAge}
                  onChange={(e) => setParticipantAge(e.target.value)}
                  className="input-field"
                  placeholder="24"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2b1722] mb-1">
                Catatan Khusus (Opsional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                placeholder="Harapan mengikuti kelas atau catatan khusus"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Link to={`/courses/${course.slug}`} className="btn-secondary">
                Batal
              </Link>
              <button
                type="submit"
                disabled={enrollMutation.isPending}
                className="btn-primary"
              >
                {enrollMutation.isPending
                  ? 'Memproses...'
                  : course.priceIdr === 0
                    ? 'Daftar Kelas Gratis'
                    : `Buat Invoice (Rp ${course.priceIdr.toLocaleString('id-ID')})`}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
