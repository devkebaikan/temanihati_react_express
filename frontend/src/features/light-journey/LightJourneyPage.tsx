import {
  ArrowRight,
  CalendarBlank,
  Check,
  Flame,
  Heart,
  MoonStars,
  Plus,
  Sparkle,
  Star,
  Trash,
  UsersThree,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatIndonesianDate,
  getHijriDateInfo,
  getLast7Days,
  getLocalDateString,
} from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import { AddAmalanModal } from './components/AddAmalanModal';
import { GenderOnboardingModal } from './components/GenderOnboardingModal';
import { MonthlyRecapPanel } from './components/MonthlyRecapPanel';
import { TaakhiGroupPanel } from './components/TaakhiGroupPanel';
import {
  CATEGORY_LABELS,
  KABAR_HATI_OPTIONS,
  applyDefaultAmalansApi,
  createAmalanApi,
  deleteAmalanApi,
  endHaidApi,
  fetchDayOverview,
  setKabarHatiApi,
  startHaidApi,
  toggleAmalanApi,
  updateGenderApi,
  type AmalanCategory,
  type DayOverview,
  type KabarHatiMood,
} from './lightJourneyApi';

type TabKey = 'daily' | 'recap' | 'taakhi';

export function LightJourneyPage() {
  const todayStr = getLocalDateString();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [activeTab, setActiveTab] = useState<TabKey>('daily');
  const [showAddModal, setShowAddModal] = useState(false);
  const [starToast, setStarToast] = useState(false);

  const queryClient = useQueryClient();
  const { user, accessToken, setSession } = useAuthStore();

  const hijriInfo = getHijriDateInfo(selectedDate);
  const weekDays = getLast7Days(todayStr);

  const { data: overview, isLoading } = useQuery({
    queryKey: ['light-journey', 'day', selectedDate],
    queryFn: () => fetchDayOverview(selectedDate),
  });

  const invalidateDay = () => {
    void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
  };

  const genderMutation = useMutation({
    mutationFn: (gender: 'MALE' | 'FEMALE') => updateGenderApi(gender),
    onSuccess: (_res, gender) => {
      if (user && accessToken && user.profile) {
        setSession(
          { ...user, profile: { ...user.profile, gender } },
          accessToken,
        );
      }
      invalidateDay();
    },
  });

  const applyDefaultsMutation = useMutation({
    mutationFn: applyDefaultAmalansApi,
    onSuccess: invalidateDay,
  });

  const toggleMutation = useMutation({
    mutationFn: (userAmalanId: string) =>
      toggleAmalanApi({
        userAmalanId,
        date: selectedDate,
        hijriDate: hijriInfo.formatted,
      }),
    onMutate: async (userAmalanId) => {
      await queryClient.cancelQueries({
        queryKey: ['light-journey', 'day', selectedDate],
      });
      const prev = queryClient.getQueryData<DayOverview>([
        'light-journey',
        'day',
        selectedDate,
      ]);
      if (prev) {
        const nextItems = prev.items.map((item) =>
          item.id === userAmalanId
            ? { ...item, isCompleted: !item.isCompleted }
            : item,
        );
        const completedCount = nextItems.filter(
          (i) => !i.isExempted && i.isCompleted,
        ).length;
        queryClient.setQueryData<DayOverview>(
          ['light-journey', 'day', selectedDate],
          {
            ...prev,
            items: nextItems,
            summary: { ...prev.summary, completedCount },
          },
        );
      }
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) {
        queryClient.setQueryData(
          ['light-journey', 'day', selectedDate],
          context.prev,
        );
      }
    },
    onSuccess: (res) => {
      if (res.data.starAwarded) {
        setStarToast(true);
        setTimeout(() => setStarToast(false), 4000);
        if (user && accessToken) {
          setSession(
            { ...user, starBalance: (user.starBalance ?? 0) + 1 },
            accessToken,
          );
        }
      }
      invalidateDay();
    },
  });

  const haidMutation = useMutation({
    mutationFn: (currentlyActive: boolean) =>
      currentlyActive ? endHaidApi(selectedDate) : startHaidApi(selectedDate),
    onSuccess: invalidateDay,
  });

  const kabarHatiMutation = useMutation({
    mutationFn: (mood: KabarHatiMood) => setKabarHatiApi(selectedDate, mood),
    onSuccess: invalidateDay,
  });

  const deleteAmalanMutation = useMutation({
    mutationFn: (id: string) => deleteAmalanApi(id),
    onSuccess: invalidateDay,
  });

  const handleAddAmalan = async (values: {
    customTitle: string;
    category: AmalanCategory;
  }) => {
    await createAmalanApi(values);
    invalidateDay();
  };

  if (isLoading || !overview) {
    return (
      <div className="rounded-3xl border border-rose-100 bg-white p-8 text-center text-sm text-[#6c5260]">
        Memuat Light Journey...
      </div>
    );
  }

  const progressPct =
    overview.summary.totalRequired > 0
      ? Math.round(
          (overview.summary.completedCount / overview.summary.totalRequired) *
            100,
        )
      : 0;

  return (
    <div className="space-y-6">
      {overview.gender === null && (
        <GenderOnboardingModal
          onSelect={async (g) => {
            await genderMutation.mutateAsync(g);
          }}
        />
      )}

      {showAddModal && (
        <AddAmalanModal
          onClose={() => setShowAddModal(false)}
          onSubmitAmalan={handleAddAmalan}
        />
      )}

      {starToast && (
        <div className="flex items-center justify-between rounded-2xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm font-medium text-cream-900 shadow-card">
          <span className="flex items-center gap-2">
            <Star size={18} weight="fill" className="text-cream-500" />
            Alhamdulillah! Seluruh amalan hari ini selesai — kamu mendapat +1 Bintang!
          </span>
        </div>
      )}

      {/* Header & Hijri Info */}
      <section className="rounded-4xl bg-hero-gradient border border-rose-100 p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Light Journey
              </span>
              {hijriInfo.isAyyamulBidh && (
                <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold text-cream-800 border border-cream-200">
                  Ayyamul Bidh ({hijriInfo.dayNumber} H)
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#2b1722]">
              {formatIndonesianDate(selectedDate)}
            </h1>
            <p className="text-sm text-[#6c5260]">{hijriInfo.formatted}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2b1722] shadow-card">
              <Flame size={15} weight="fill" className="text-rose-500" />
              <span>{overview.streak} Hari Streak</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-cream-800 border border-cream-200">
              <Star size={15} weight="fill" className="text-cream-500" />
              <span>{overview.starBalance} Bintang</span>
            </span>
          </div>
        </div>

        {/* 7-Day Calendar Strip */}
        <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekDays.map((d) => {
            const isSelected = d.date === selectedDate;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelectedDate(d.date)}
                className={`flex flex-col items-center rounded-2xl py-2 text-xs transition-all ${
                  isSelected
                    ? 'bg-cta-gradient text-white shadow-soft'
                    : 'bg-white/80 text-[#6c5260] hover:bg-white'
                }`}
              >
                <span className="text-[10px] uppercase">{d.shortDay}</span>
                <span className="mt-0.5 text-sm font-semibold">{d.dayNum}</span>
              </button>
            );
          })}
        </div>

        {/* Gender-aware Haid Mode Toggle */}
        {overview.gender === 'FEMALE' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-mauve-200 bg-mauve-50/80 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs text-mauve-900">
              <MoonStars size={16} weight="fill" className="text-mauve-600" />
              <span>
                {overview.isHaidActive
                  ? 'Mode haid aktif — amalan shalat & puasa dijeda otomatis.'
                  : 'Sedang berhalangan? Aktifkan mode haid agar hitungan tetap adil.'}
              </span>
            </div>
            <button
              type="button"
              disabled={haidMutation.isPending}
              onClick={() => haidMutation.mutate(overview.isHaidActive)}
              className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-mauve-800 border border-mauve-200 hover:bg-mauve-100"
            >
              {overview.isHaidActive ? 'Sudah suci' : 'Sedang haid'}
            </button>
          </div>
        )}
      </section>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-rose-100 bg-white p-1 shadow-card">
          {[
            { id: 'daily', label: 'Amalan Harian', icon: Sparkle },
            { id: 'recap', label: 'Rekap Bulanan', icon: CalendarBlank },
            { id: 'taakhi', label: 'Teman Perjalanan', icon: UsersThree },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-rose-500 text-white'
                    : 'text-[#6c5260] hover:text-rose-700'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'daily' && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50"
          >
            <Plus size={15} />
            <span>Tambah Amalan</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'daily' && (
        <div className="space-y-6">
          {!overview.hasConfiguredAmalans ? (
            <div className="rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-card">
              <Sparkle size={28} className="mx-auto text-rose-500" />
              <h2 className="mt-3 font-display text-xl font-semibold text-[#2b1722]">
                Atur Amalan Harianmu
              </h2>
              <p className="mt-1 text-sm text-[#6c5260]">
                Mulai cepat dengan 7 amalan bawaan (Shalat, Dzikir Pagi/Petang,
                Tilawah, Dhuha, Sedekah, Muraja&apos;ah) atau buat daftar sendiri.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  disabled={applyDefaultsMutation.isPending}
                  onClick={() => applyDefaultsMutation.mutate()}
                  className="rounded-full bg-cta-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-soft"
                >
                  {applyDefaultsMutation.isPending
                    ? 'Menyiapkan...'
                    : 'Pakai Amalan Bawaan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="rounded-full border border-rose-200 bg-white px-6 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-50"
                >
                  Buat Sendiri
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                    Checklist Amalan ({overview.summary.completedCount}/
                    {overview.summary.totalRequired})
                  </h2>
                  <p className="text-xs text-[#6c5260]">
                    Selesaikan seluruh amalan wajib harian untuk meraih +1 Bintang.
                  </p>
                </div>
                <span className="text-sm font-semibold text-rose-600">
                  {progressPct}%
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-rose-100">
                <div
                  className="h-full rounded-full bg-cta-gradient transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-5 space-y-2.5">
                {overview.items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                      item.isExempted
                        ? 'border-mauve-100 bg-mauve-50/50 opacity-70'
                        : item.isCompleted
                          ? 'border-rose-200 bg-rose-50/60'
                          : 'border-rose-100 bg-white hover:bg-blush-50/40'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={item.isExempted}
                      onClick={() => toggleMutation.mutate(item.id)}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          item.isExempted
                            ? 'border-mauve-300 bg-mauve-100 text-mauve-500'
                            : item.isCompleted
                              ? 'border-rose-500 bg-rose-500 text-white'
                              : 'border-rose-300 bg-white'
                        }`}
                      >
                        {item.isCompleted && <Check size={14} weight="bold" />}
                      </span>
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            item.isCompleted && !item.isExempted
                              ? 'line-through text-[#6c5260]'
                              : 'text-[#2b1722]'
                          }`}
                        >
                          {item.customTitle}
                        </p>
                        <p className="text-[11px] text-[#6c5260]">
                          {CATEGORY_LABELS[item.category]}
                          {item.isExempted ? ' · Dijeda (Mode Haid)' : ''}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      {item.targetLink && (
                        <Link
                          to={item.targetLink}
                          className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <span>Buka</span>
                          <ArrowRight size={12} />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteAmalanMutation.mutate(item.id)}
                        aria-label={`Hapus ${item.customTitle}`}
                        className="rounded-full p-1.5 text-[#6c5260]/70 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Kabar Hati Check-in */}
          <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <Heart size={19} weight="fill" className="text-rose-500" />
              <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                Bagaimana kehadiran hatimu hari ini?
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6c5260]">
              Refleksi personal tanpa penilaian benar atau salah.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {KABAR_HATI_OPTIONS.map((opt) => {
                const active = overview.kabarHati === opt.id;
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
      )}

      {activeTab === 'recap' && (
        <MonthlyRecapPanel month={selectedDate.slice(0, 7)} />
      )}

      {activeTab === 'taakhi' && <TaakhiGroupPanel date={selectedDate} />}
    </div>
  );
}
