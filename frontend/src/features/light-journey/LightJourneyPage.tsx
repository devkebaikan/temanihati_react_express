import {
  ArrowRight,
  CalendarBlank,
  Check,
  Flame,
  MoonStars,
  PencilSimple,
  Plus,
  Sparkle,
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
import { MoodGuidanceCard } from './components/MoodGuidanceCard';
import { MoodGuidanceModal } from './components/MoodGuidanceModal';
import { MoodIcon } from './components/MoodIcon';
import { PohonAmalCard } from './components/PohonAmalCard';
import { TaakhiGroupPanel } from './components/TaakhiGroupPanel';
import { ShalatWidget } from '../shalat/ShalatWidget';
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
  type MoodQuote,
} from './lightJourneyApi';

type TabKey = 'daily' | 'recap' | 'taakhi';

export function LightJourneyPage() {
  const todayStr = getLocalDateString();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [activeTab, setActiveTab] = useState<TabKey>('daily');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [moodModalOpen, setMoodModalOpen] = useState(false);
  const [modalMood, setModalMood] = useState<KabarHatiMood | null>(null);
  const [modalQuote, setModalQuote] = useState<MoodQuote | null>(null);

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
    onSuccess: () => {
      invalidateDay();
    },
  });

  const haidMutation = useMutation({
    mutationFn: (currentlyActive: boolean) =>
      currentlyActive ? endHaidApi(selectedDate) : startHaidApi(selectedDate),
    onSuccess: invalidateDay,
  });

  const kabarHatiMutation = useMutation({
    mutationFn: (mood: KabarHatiMood) =>
      setKabarHatiApi(selectedDate, mood, 'light-journey'),
    onSuccess: (res, mood) => {
      setModalMood(mood);
      setModalQuote(res.data.quote);
      setMoodModalOpen(true);
      invalidateDay();
    },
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
        Memuat Teman Langkah...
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

      {/* Page Title */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-surface-700">
          Teman Langkah
        </h1>
        <div className="flex items-center gap-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-50 px-3 py-1 text-xs font-semibold text-surface-700 border border-surface-300 shadow-sm">
            <Flame size={14} weight="fill" className="text-accent-500" />
            <span>{overview.streak} Hari Streak</span>
          </span>
        </div>
      </div>

      {/* Top Split: Unified Prayer+Date Hero (Left) + 7-Day Calendar & Haid Mode (Right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7">
          <ShalatWidget
            gregorianDate={formatIndonesianDate(selectedDate)}
            hijriDate={hijriInfo.formatted}
            isAyyamulBidh={hijriInfo.isAyyamulBidh}
            ayyamulBidhDay={hijriInfo.dayNumber}
          />
        </div>

        <section className="lg:col-span-5 card !p-4 sm:!p-5 flex flex-col justify-between gap-3.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-surface-600">
                7 hari terakhir
              </p>
              <span className="text-[11px] font-medium text-surface-600">
                Ketuk tanggal untuk melihat catatan
              </span>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1 sm:gap-1.5">
              {weekDays.map((d) => {
                const isSelected = d.date === selectedDate;
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`flex min-h-[52px] min-w-[38px] flex-col items-center justify-center rounded-2xl py-2 text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary-500 text-surface-50 shadow-sm'
                        : 'bg-surface-100 text-surface-700 border border-surface-300 hover:border-primary-300 hover:text-primary-600'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wide">
                      {d.shortDay}
                    </span>
                    <span className="mt-0.5 text-sm font-semibold tabular-nums">
                      {d.dayNum}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gender-aware Haid Mode Toggle */}
          {overview.gender === 'FEMALE' && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-secondary-200 bg-secondary-50 px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs text-secondary-700 min-w-0">
                <MoonStars
                  size={15}
                  weight="fill"
                  className="text-secondary-500 shrink-0"
                />
                <span className="truncate sm:whitespace-normal">
                  {overview.isHaidActive
                    ? 'Mode haid aktif (dijeda)'
                    : 'Sedang berhalangan?'}
                </span>
              </div>
              <button
                type="button"
                disabled={haidMutation.isPending}
                onClick={() => haidMutation.mutate(overview.isHaidActive)}
                className="shrink-0 rounded-full bg-surface-50 px-3 py-1 min-h-[32px] text-[11px] font-semibold text-secondary-700 border border-secondary-200 hover:bg-secondary-100 transition-colors cursor-pointer"
              >
                {overview.isHaidActive ? 'Sudah suci' : 'Mode haid'}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Sub-Tabs (clean 3-tab segmented control, no wrapping) */}
     <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-rose-100 bg-neutral-200 p-1 shadow-card">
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
                    ? 'bg-primary-500 text-white'
                    : 'text-[#6c5260] hover:text-rose-700'
                }`}
              >
                <Icon size={15} className='hidden md:block' />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* {activeTab === 'daily' && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50"
          >
            <Plus size={15} />
            <span>Tambah Amalan</span>
          </button>
        )} */}
      </div>

      {/* Tab Content */}
      {activeTab === 'daily' && (
        <div className="space-y-6">
          {!overview.hasConfiguredAmalans ? (
            <div className="card p-6 sm:p-8 text-center">
              <Sparkle size={28} className="mx-auto text-primary-500" />
              <h2 className="mt-3 font-display text-xl font-semibold text-surface-700">
                Atur Amalan Harianmu
              </h2>
              <p className="mt-1 text-sm text-surface-600 max-w-md mx-auto">
                Mulai cepat dengan 7 amalan bawaan (Shalat, Dzikir Pagi/Petang,
                Tilawah, Dhuha, Sedekah, Muraja&apos;ah) atau buat daftar sendiri.
              </p>
              <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  disabled={applyDefaultsMutation.isPending}
                  onClick={() => applyDefaultsMutation.mutate()}
                  className="btn-primary text-xs sm:text-sm"
                >
                  {applyDefaultsMutation.isPending
                    ? 'Menyiapkan...'
                    : 'Pakai Amalan Bawaan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="btn-outline text-xs sm:text-sm"
                >
                  Buat Sendiri
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
              {/* Compact Mobile Pohon Amal Banner above Checklist */}
              {/* <div className="lg:hidden flex items-center justify-between gap-3 rounded-2xl border border-surface-300 bg-surface-50 px-4 py-3 shadow-card">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-50 border border-sage-200 text-sage-500">
                    <Plant size={18} weight="fill" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-surface-700 truncate">
                      Pohon Amal Hari Ini
                    </p>
                    <p className="text-[11px] text-surface-600">
                      {overview.summary.completedCount} dari{' '}
                      {overview.summary.totalRequired} amalan selesai
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-primary-50 border border-primary-200 px-2.5 py-1 text-xs font-semibold text-primary-600 tabular-nums">
                  {progressPct}%
                </span>
              </div> */}

              {/* On mobile, Checklist appears first; on desktop, PohonAmal sits left */}
              <div className="order-1 lg:order-1 lg:col-span-5">
                <PohonAmalCard
                  completedCount={overview.summary.completedCount}
                  totalRequired={overview.summary.totalRequired}
                  streak={overview.streak}
                />
              </div>

              <div className="order-2 lg:order-2 lg:col-span-7 card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-surface-700">
                        Checklist Amalan ({overview.summary.completedCount}/
                        {overview.summary.totalRequired})
                      </h2>
                      {/* <span className="rounded-full bg-primary-50 border border-primary-200 px-2 py-0.5 text-[11px] font-semibold text-primary-600 tabular-nums">
                        {progressPct}%
                      </span> */}
                    </div>
                    <p className="mt-0.5 text-xs text-surface-600">
                      Centang amalan wajib harianmu untuk menjaga konsistensi ibadah.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsEditMode((v) => !v)}
                      aria-pressed={isEditMode}
                      className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        isEditMode
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-surface-300 bg-surface-50 text-surface-600 hover:border-primary-300'
                      }`}
                    >
                      <PencilSimple size={13} />
                      <span>{isEditMode ? 'Selesai' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddModal(true)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-primary-500 px-3 py-1 text-xs font-semibold text-surface-50 hover:bg-primary-600 transition-colors cursor-pointer"
                    >
                      <Plus size={14} weight="bold" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-primary-100">
                  <div
                    className="h-full rounded-full bg-primary-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="mt-5 space-y-2.5">
                  {overview.items.map((item) => (
                    <div
                      key={item.id}
                      className={`flex min-h-[54px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                        item.isExempted
                          ? 'border-secondary-200 bg-secondary-50/70 opacity-75'
                          : item.isCompleted
                            ? 'border-primary-200 bg-primary-50/60'
                            : 'border-surface-300 bg-surface-50 hover:border-primary-300'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={item.isExempted}
                        onClick={() => toggleMutation.mutate(item.id)}
                        className="flex flex-1 min-w-0 items-center gap-3 text-left py-0.5 cursor-pointer disabled:cursor-default"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            item.isExempted
                              ? 'border-secondary-300 bg-secondary-100 text-secondary-500'
                              : item.isCompleted
                                ? 'border-primary-500 bg-primary-500 text-surface-50'
                                : 'border-surface-400 bg-surface-50'
                          }`}
                        >
                          {item.isCompleted && <Check size={14} weight="bold" />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate sm:whitespace-normal ${
                              item.isCompleted && !item.isExempted
                                ? 'text-surface-600'
                                : 'text-surface-700'
                            }`}
                          >
                            {item.customTitle}
                          </p>
                          <p className="text-[11px] text-surface-600">
                            {CATEGORY_LABELS[item.category]}
                            {item.isExempted
                              ? ' · Dijeda (Mode Haid)'
                              : item.isCompleted
                                ? ' · Selesai'
                                : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.targetLink && !isEditMode && (
                          <Link
                            to={item.targetLink}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-surface-200 px-3 py-1 text-[11px] font-semibold text-primary-600 hover:bg-primary-100 transition-colors"
                          >
                            <span>Buka</span>
                            <ArrowRight size={12} />
                          </Link>
                        )}
                        {isEditMode && (
                          <button
                            type="button"
                            onClick={() => deleteAmalanMutation.mutate(item.id)}
                            aria-label={`Hapus ${item.customTitle}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors cursor-pointer"
                          >
                            <Trash size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              
            </div>
          )}

          {/* Today's Mood Check-in (5-col symmetric strip, high-contrast unselected state) */}
          <section className="card">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-surface-700">
                Bagaimana suasana hatimu hari ini?
              </h2>
            </div>
            <p className="mt-1 text-xs text-surface-600">
              {overview.kabarHati ? (
                <>
                  Mood hari ini sudah dipilih (1x/hari). Kamu dapat mengubahnya
                  melalui halaman{' '}
                  <Link
                    to="/dashboard"
                    className="font-semibold text-primary-600 underline"
                  >
                    Dashboard
                  </Link>
                  .
                </>
              ) : (
                'Pilih kondisi emosimu (1x per hari) untuk menerima afirmasi dan ayat penguat hati.'
              )}
            </p>
            <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2.5">
              {KABAR_HATI_OPTIONS.map((opt) => {
                const active = overview.kabarHati === opt.id;
                const locked = Boolean(overview.kabarHati) && !active;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={locked || kabarHatiMutation.isPending}
                    onClick={() => {
                      if (active) {
                        setModalMood(overview.kabarHati);
                        setModalQuote(overview.kabarHatiQuote);
                        setMoodModalOpen(true);
                        return;
                      }
                      kabarHatiMutation.mutate(opt.id);
                    }}
                    className={`group flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-1.5 py-3 text-center transition-all ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm cursor-pointer'
                        : locked
                          ? 'border-surface-300 bg-surface-100 text-surface-700 opacity-80 cursor-not-allowed'
                          : 'border-surface-300 bg-surface-50 text-surface-700 hover:border-primary-400 cursor-pointer'
                    }`}
                  >
                    <MoodIcon
                      mood={opt.id}
                      sizeClass="h-9 w-9 sm:h-11 sm:w-11"
                      className={`border border-surface-300 shadow-sm transition-transform duration-200 ${
                        locked ? '' : 'group-hover:scale-105'
                      } ${active ? 'scale-105 ring-2 ring-primary-300' : ''}`}
                    />
                    <span className="text-[11px] sm:text-xs font-semibold truncate max-w-full">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <MoodGuidanceCard
              mood={overview.kabarHati}
              quote={overview.kabarHatiQuote}
            />
          </section>

          <MoodGuidanceModal
            open={moodModalOpen}
            onClose={() => setMoodModalOpen(false)}
            mood={modalMood ?? overview.kabarHati}
            quote={modalQuote ?? overview.kabarHatiQuote}
          />
        </div>
      )}

      {activeTab === 'recap' && (
        <MonthlyRecapPanel month={selectedDate.slice(0, 7)} />
      )}

      {activeTab === 'taakhi' && <TaakhiGroupPanel date={selectedDate} />}
    </div>
  );
}
