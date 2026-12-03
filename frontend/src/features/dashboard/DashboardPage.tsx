import {
  BookOpenText,
  Flame,
  Heart,
  Notebook,
  Sparkle,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getLocalDateString } from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import {
  KABAR_HATI_OPTIONS,
  fetchDayOverview,
  setKabarHatiApi,
  type KabarHatiMood,
  type MoodQuote,
} from '../light-journey/lightJourneyApi';
import { MoodCalendarCard } from '../light-journey/components/MoodCalendarCard';
import { MoodGuidanceCard } from '../light-journey/components/MoodGuidanceCard';
import { MoodGuidanceModal } from '../light-journey/components/MoodGuidanceModal';
import { MoodIcon } from '../light-journey/components/MoodIcon';
import { PohonAmalCard } from '../light-journey/components/PohonAmalCard';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const todayStr = getLocalDateString();
  const name = user?.profile?.fullName || 'Sahabat';

  const [moodModalOpen, setMoodModalOpen] = useState(false);
  const [modalMood, setModalMood] = useState<KabarHatiMood | null>(null);
  const [modalQuote, setModalQuote] = useState<MoodQuote | null>(null);

  const { data: lj } = useQuery({
    queryKey: ['light-journey', 'day', todayStr],
    queryFn: () => fetchDayOverview(todayStr),
  });

  const kabarHatiMutation = useMutation({
    mutationFn: (mood: KabarHatiMood) =>
      setKabarHatiApi(todayStr, mood, 'dashboard'),
    onSuccess: (res, mood) => {
      setModalMood(mood);
      setModalQuote(res.data.quote);
      setMoodModalOpen(true);
      void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
    },
  });

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <span className="section-label">Assalamu&apos;alaikum</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
          Selamat datang kembali,{' '}
          <span className="italic font-normal text-[#be416a]">{name}</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#6c5260]">
          Ambil napas sejenak, niatkan karena Allah, lalu lanjutkan langkah kecil
          ibadahmu hari ini dalam ketenangan.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/teman-langkah" className="btn-primary text-xs px-5 py-2.5">
            <Sparkle size={16} weight="fill" />
            <span>Buka Teman Langkah</span>
          </Link>
          <Link to="/quran" className="btn-outline text-xs px-5 py-2.5">
            <BookOpenText size={16} />
            <span>Lanjut Tilawah</span>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Link to="/teman-langkah" className="card card-hover block">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Teman Langkah Hari Ini
            </h2>
            <span className="tag gap-1">
              <Flame size={14} weight="fill" className="text-[#c4824d]" />
              <span>{lj?.streak ?? 0} Hari Streak</span>
            </span>
          </div>
          <p className="mt-2.5 text-sm text-[#6c5260]">
            {lj?.hasConfiguredAmalans
              ? `${lj.summary.completedCount} dari ${lj.summary.totalRequired} amalan hari ini selesai.`
              : 'Belum diatur — klik untuk mulai memilih amalan harianmu.'}
          </p>
        </Link>

        <Link to="/tadabbur" className="card card-hover block">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Ruang Tadabbur
            </h2>
            <Notebook size={20} className="text-[#be416a]" />
          </div>
          <p className="mt-2.5 text-sm text-[#6c5260]">
            Tuangkan perenungan ayat Al-Qur&apos;an secara pribadi atau bagikan ke
            komunitas sebagai pengingat bersama.
          </p>
        </Link>
      </div>

      <section className="card">
        <div className="flex items-center gap-2">
          <Heart size={20} weight="fill" className="text-[#be416a]" />
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#2b1722]">
            Bagaimana suasana hatimu hari ini?
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6c5260]">
          Pilih kondisi emosimu untuk mengenali perasaan diri dan menerima afirmasi serta ayat penguat hati.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {KABAR_HATI_OPTIONS.map((opt) => {
            const active = lj?.kabarHati === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => kabarHatiMutation.mutate(opt.id)}
                className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-sm font-medium transition-all ${
                  active
                    ? opt.activeClass
                    : 'border-[#ebd9e0] bg-[#faf6f4] text-[#6c5260] hover:border-[#be416a]/40 hover:bg-white'
                }`}
              >
                <MoodIcon
                  mood={opt.id}
                  sizeClass="h-12 w-12"
                  className={`border border-[#ebd9e0] shadow-sm transition-transform duration-200 group-hover:scale-110 ${
                    active ? 'scale-105 ring-2 ring-[#be416a]/30' : ''
                  }`}
                />
                <span className="text-xs sm:text-sm font-semibold">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        <MoodGuidanceCard mood={lj?.kabarHati} quote={lj?.kabarHatiQuote} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className={lj?.hasConfiguredAmalans ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <MoodCalendarCard />
        </div>

        {lj?.hasConfiguredAmalans && (
          <div className="lg:col-span-5">
            <PohonAmalCard
              completedCount={lj.summary.completedCount}
              totalRequired={lj.summary.totalRequired}
              streak={lj.streak}
              compact
            />
          </div>
        )}
      </div>

      <MoodGuidanceModal
        open={moodModalOpen}
        onClose={() => setMoodModalOpen(false)}
        mood={modalMood ?? lj?.kabarHati}
        quote={modalQuote ?? lj?.kabarHatiQuote}
      />
    </div>
  );
}
