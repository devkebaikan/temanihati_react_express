import {
  ArrowCounterClockwise,
  Check,
  CheckCircle,
  Copy,
  HandsPraying,
  MagnifyingGlass,
  MoonStars,
  Sparkle,
  SunHorizon,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getHijriDateInfo, getLocalDateString } from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import {
  fetchDayOverview,
  toggleAmalanApi,
} from '../light-journey/lightJourneyApi';
import {
  DOA_HARIAN,
  DZIKIR_PAGI,
  DZIKIR_PETANG,
  type DoaCategory,
  type DzikirItem,
} from './doaData';

type TabKey = 'pagi' | 'petang' | 'doa';
type DoaCategoryFilter = 'ALL' | DoaCategory;

export function DoaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'pagi';
  const [activeTab, setActiveTab] = useState<TabKey>(
    ['pagi', 'petang', 'doa'].includes(initialTab) ? initialTab : 'pagi',
  );

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] =
    useState<DoaCategoryFilter>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ljFeedback, setLjFeedback] = useState<string | null>(null);

  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const todayStr = getLocalDateString();
  const hijriInfo = getHijriDateInfo(todayStr);

  const { data: ljDay } = useQuery({
    queryKey: ['light-journey', 'day', todayStr],
    queryFn: () => fetchDayOverview(todayStr),
    enabled: Boolean(user),
  });

  const targetDzikirTitle =
    activeTab === 'pagi'
      ? 'Dzikir Pagi'
      : activeTab === 'petang'
        ? 'Dzikir Petang'
        : null;

  const matchingLjAmalan = useMemo(() => {
    if (!ljDay || !targetDzikirTitle) return null;
    return (
      ljDay.items.find(
        (i) => i.customTitle.toLowerCase() === targetDzikirTitle.toLowerCase(),
      ) ?? null
    );
  }, [ljDay, targetDzikirTitle]);

  const markLjMutation = useMutation({
    mutationFn: async () => {
      if (!matchingLjAmalan) return;
      return toggleAmalanApi({
        userAmalanId: matchingLjAmalan.id,
        date: todayStr,
        hijriDate: hijriInfo.formatted,
      });
    },
    onSuccess: () => {
      setLjFeedback(`${targetDzikirTitle} berhasil ditandai di Light Journey!`);
      setTimeout(() => setLjFeedback(null), 4000);
      void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
    },
  });

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setLjFeedback(null);
  };

  const incrementCount = (item: DzikirItem) => {
    setCounts((prev) => {
      const current = prev[item.id] ?? 0;
      if (current >= item.targetCount) return prev;
      return { ...prev, [item.id]: current + 1 };
    });
  };

  const resetCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const handleCopy = async (
    id: string,
    title: string,
    arabic: string,
    latin: string,
    translation: string,
    source: string,
  ) => {
    const text = `${title}\n\n${arabic}\n\n${latin}\n\n"${translation}"\n(${source})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const filteredDoa = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOA_HARIAN.filter((d) => {
      const matchCat =
        categoryFilter === 'ALL' || d.category === categoryFilter;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.source.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  const dzikirList = activeTab === 'pagi' ? DZIKIR_PAGI : DZIKIR_PETANG;
  const completedDzikirCount = dzikirList.filter(
    (item) => (counts[item.id] ?? 0) >= item.targetCount,
  ).length;

  return (
    <div className="container-xl py-8 sm:py-12">
      {/* Header */}
      <section className="card bg-petal-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="section-label">Dzikir &amp; Doa Harian</span>
            <h1 className="font-display text-3xl font-semibold text-[#2b1722] sm:text-4xl">
              Doa &amp; Al-Ma&apos;tsurat
            </h1>
            <p className="mt-1.5 text-sm text-[#6c5260] max-w-xl">
              Tenangkan hati dengan dzikir pagi, dzikir petang, dan kumpulan doa
              pilihan lengkap dengan penghitung tasbih interaktif.
            </p>
          </div>

          {activeTab !== 'doa' && (
            <div className="rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3 text-right shadow-sm">
              <p className="text-[11px] font-medium text-[#6c5260]">
                Progres {activeTab === 'pagi' ? 'Dzikir Pagi' : 'Dzikir Petang'}
              </p>
              <p className="text-lg font-display font-semibold text-[#be416a]">
                {completedDzikirCount} / {dzikirList.length} Bacaan
              </p>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[#ebd9e0] bg-white p-1">
            <button
              type="button"
              onClick={() => handleTabChange('pagi')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'pagi'
                  ? 'bg-[#be416a] text-white'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <SunHorizon size={15} />
              <span>Dzikir Pagi</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('petang')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'petang'
                  ? 'bg-[#be416a] text-white'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <MoonStars size={15} />
              <span>Dzikir Petang</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('doa')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'doa'
                  ? 'bg-[#be416a] text-white'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <HandsPraying size={15} />
              <span>Kumpulan Doa</span>
            </button>
          </div>

          {user && matchingLjAmalan && (
            <button
              type="button"
              disabled={matchingLjAmalan.isCompleted || markLjMutation.isPending}
              onClick={() => markLjMutation.mutate()}
              className={
                matchingLjAmalan.isCompleted
                  ? 'btn-outline text-xs px-4 py-2 !border-emerald-300 !text-emerald-700'
                  : 'btn-primary text-xs px-4 py-2'
              }
            >
              {matchingLjAmalan.isCompleted ? (
                <>
                  <CheckCircle size={15} weight="fill" />
                  <span>Sudah Selesai di Light Journey</span>
                </>
              ) : (
                <>
                  <Sparkle size={15} weight="fill" />
                  <span>Tandai Selesai di Light Journey</span>
                </>
              )}
            </button>
          )}
        </div>

        {ljFeedback && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {ljFeedback}
          </div>
        )}
      </section>

      {/* Content */}
      {activeTab !== 'doa' ? (
        <div className="mt-8 space-y-4">
          {dzikirList.map((item, idx) => {
            const count = counts[item.id] ?? 0;
            const isDone = count >= item.targetCount;

            return (
              <article
                key={item.id}
                className={`card transition-colors ${
                  isDone ? '!border-[#be416a]/40 !bg-[#fdf4f7]/40' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebd9e0]/60 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f6ede9] text-xs font-semibold text-[#982d50]">
                      {idx + 1}
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                        {item.title}
                      </h2>
                      <p className="text-[11px] text-[#6c5260]">{item.source}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          item.id,
                          item.title,
                          item.arabic,
                          item.latin,
                          item.translation,
                          item.source,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#f6ede9] px-3 py-1 text-xs font-medium text-[#6c5260] hover:text-[#be416a]"
                    >
                      {copiedId === item.id ? (
                        <Check size={13} className="text-emerald-600" />
                      ) : (
                        <Copy size={13} />
                      )}
                      <span>{copiedId === item.id ? 'Tersalin' : 'Salin'}</span>
                    </button>

                    {count > 0 && (
                      <button
                        type="button"
                        onClick={() => resetCount(item.id)}
                        className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
                        aria-label="Reset hitungan"
                      >
                        <ArrowCounterClockwise size={14} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => incrementCount(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#be416a] text-white hover:bg-[#982d50]'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <Check size={14} weight="bold" />
                          <span>
                            {count}/{item.targetCount}
                          </span>
                        </>
                      ) : (
                        <span>
                          Hitung {count}/{item.targetCount}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                <p className="font-arabic mt-5 text-right text-3xl leading-[2.3] text-[#2b1722]">
                  {item.arabic}
                </p>
                <p className="mt-4 text-sm italic text-[#982d50]">
                  {item.latin}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6c5260]">
                  {item.translation}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {/* Search & Category Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c5260]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari doa atau artinya..."
                className="input-pill pl-11"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'ALL',
                  'Doa Sehari-hari',
                  "Doa Al-Qur'an",
                  'Doa Ketenangan & Perlindungan',
                ] as DoaCategoryFilter[]
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    categoryFilter === cat
                      ? 'border-[#be416a] bg-[#be416a] text-white'
                      : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a]/40'
                  }`}
                >
                  {cat === 'ALL' ? 'Semua' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredDoa.map((doa) => (
              <article key={doa.id} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="tag text-[11px]">{doa.category}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          doa.id,
                          doa.title,
                          doa.arabic,
                          doa.latin,
                          doa.translation,
                          doa.source,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#f6ede9] px-2.5 py-1 text-xs font-medium text-[#6c5260] hover:text-[#be416a]"
                    >
                      {copiedId === doa.id ? (
                        <Check size={13} className="text-emerald-600" />
                      ) : (
                        <Copy size={13} />
                      )}
                      <span>{copiedId === doa.id ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-semibold text-[#2b1722]">
                    {doa.title}
                  </h2>

                  <p className="font-arabic mt-4 text-right text-2xl leading-[2.2] text-[#2b1722]">
                    {doa.arabic}
                  </p>
                  <p className="mt-3 text-sm italic text-[#982d50]">
                    {doa.latin}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6c5260]">
                    {doa.translation}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-[#ebd9e0]/60 text-xs font-medium text-[#6c5260]">
                  Sumber: {doa.source}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
