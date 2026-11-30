import {
  BookOpenText,
  Flame,
  Heart,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getLocalDateString } from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import {
  KABAR_HATI_OPTIONS,
  fetchDayOverview,
  setKabarHatiApi,
  type KabarHatiMood,
} from '../light-journey/lightJourneyApi';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const todayStr = getLocalDateString();
  const name = user?.profile?.fullName || 'Sahabat';

  const { data: lj } = useQuery({
    queryKey: ['light-journey', 'day', todayStr],
    queryFn: () => fetchDayOverview(todayStr),
  });

  const kabarHatiMutation = useMutation({
    mutationFn: (mood: KabarHatiMood) => setKabarHatiApi(todayStr, mood),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
    },
  });

  return (
    <div className="space-y-6">
      <section className="rounded-4xl bg-hero-gradient border border-rose-100 p-6 shadow-card sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
          Assalamu&apos;alaikum
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#2b1722] sm:text-3xl">
          Selamat datang kembali, {name}!
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#6c5260]">
          Ambil napas sejenak, niatkan karena Allah, lalu lanjutkan langkah kecil
          ibadahmu hari ini.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/light-journey"
            className="inline-flex items-center gap-2 rounded-full bg-cta-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
          >
            <Sparkle size={16} weight="fill" />
            <span>Buka Light Journey</span>
          </Link>
          <Link
            to="/quran"
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-50"
          >
            <BookOpenText size={16} />
            <span>Lanjut Tilawah</span>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          to="/light-journey"
          className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card transition-all hover:border-rose-200 hover:shadow-soft"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Light Journey Hari Ini
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-1 text-xs font-semibold text-cream-800">
              <Flame size={14} weight="fill" className="text-cream-500" />
              <span>{lj?.streak ?? 0} Hari Streak</span>
            </span>
          </div>
          <p className="mt-2 text-sm text-[#6c5260]">
            {lj?.hasConfiguredAmalans
              ? `${lj.summary.completedCount} dari ${lj.summary.totalRequired} amalan hari ini selesai.`
              : 'Belum diatur — klik untuk mulai memilih amalan harianmu.'}
          </p>
        </Link>

        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Guardian of The Light
            </h2>
            <ShieldCheck size={20} className="text-rose-500" />
          </div>
          <p className="mt-2 text-sm text-[#6c5260]">
            0 ayat tercatat dalam koleksi hafalanmu. Mulai catat satu rentang
            surah untuk jadwal murojaah harian.
          </p>
        </div>
      </div>

      <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2">
          <Heart size={20} weight="fill" className="text-rose-500" />
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Bagaimana kehadiran hatimu hari ini?
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6c5260]">
          Ini adalah refleksi personal, bukan pengukuran. Tidak ada nilai benar atau salah.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {KABAR_HATI_OPTIONS.map((opt) => {
            const active = lj?.kabarHati === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => kabarHatiMutation.mutate(opt.id)}
                className={`rounded-2xl border px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'border-rose-500 bg-rose-50 text-rose-800 shadow-card'
                    : 'border-rose-100 bg-blush-50/40 text-[#6c5260] hover:border-rose-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
