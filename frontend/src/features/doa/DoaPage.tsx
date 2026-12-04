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
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { ShareButton } from '../../components/ui/ShareModal';
import { getHijriDateInfo, getLocalDateString } from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import {
  fetchDayOverview,
  toggleAmalanApi,
} from '../light-journey/lightJourneyApi';
import {
  DZIKIR_PAGI,
  DZIKIR_PETANG,
  type DzikirItem,
} from './doaData';
import { fetchPaginatedDoa } from './doaApi';

type TabKey = 'pagi' | 'petang' | 'doa';

export function DoaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabKey) || 'pagi';
  const [activeTab, setActiveTab] = useState<TabKey>(
    ['pagi', 'petang', 'doa'].includes(initialTab) ? initialTab : 'pagi',
  );

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [doaPage, setDoaPage] = useState(1);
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
      setLjFeedback(`${targetDzikirTitle} berhasil ditandai di Teman Langkah!`);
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

  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const DOA_PER_PAGE = 12;

  const {
    data: doaResponse,
    isLoading: loadingDoa,
    isFetching: fetchingDoa,
    isError: errorDoa,
    refetch: refetchDoa,
  } = useQuery({
    queryKey: ['doa', 'paginated', doaPage, DOA_PER_PAGE, debouncedSearch, categoryFilter],
    queryFn: () =>
      fetchPaginatedDoa({
        page: doaPage,
        limit: DOA_PER_PAGE,
        q: debouncedSearch,
        grup: categoryFilter,
      }),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10,
    enabled: activeTab === 'doa',
  });

  const doaGroups = doaResponse?.groups ?? [];
  const paginatedDoa = doaResponse?.items ?? [];
  const doaTotal = doaResponse?.meta.total ?? 0;
  const totalAllDoa = doaResponse?.totalAll ?? 0;
  const totalDoaPages = doaResponse?.meta.totalPages ?? 1;
  const safeDoaPage = doaResponse?.meta.page ?? 1;

  const goToDoaPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalDoaPages, nextPage));
    setDoaPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dzikirList = activeTab === 'pagi' ? DZIKIR_PAGI : DZIKIR_PETANG;
  const completedDzikirCount = dzikirList.filter(
    (item) => (counts[item.id] ?? 0) >= item.targetCount,
  ).length;

  return (
    <div className="container-xl py-8 sm:py-12">
      <SeoHead
        title="Doa & Dzikir Harian (Al-Ma'tsurat)"
        description="Kumpulan dzikir pagi, dzikir petang, dan doa harian lengkap dengan penghitung tasbih interaktif di Temani Hati."
      />
      {/* Header */}
      <section className="card bg-petal-soft">
        <div className="flex items-center justify-between gap-3">
          <span className="section-label !mb-0">Dzikir &amp; Doa Harian</span>
          <ShareButton
            iconOnly
            title="Doa & Dzikir Harian - Temani Hati"
            description="Dzikir pagi-petang dan kumpulan doa harian lengkap dengan tasbih interaktif"
            label="Bagikan Halaman Doa & Dzikir"
          />
        </div>

        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold text-[#2b1722] sm:text-3xl lg:text-4xl">
              Doa &amp; Al-Ma&apos;tsurat
            </h1>
            <p className="mt-1.5 text-sm text-[#6c5260] max-w-xl leading-relaxed">
              Tenangkan hati dengan dzikir pagi, dzikir petang, dan kumpulan doa
              pilihan lengkap dengan penghitung tasbih interaktif.
            </p>
          </div>

          {activeTab !== 'doa' && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebd9e0] bg-white px-4 py-2.5 shadow-sm md:block md:shrink-0 md:py-3 md:text-right">
              <p className="text-xs md:text-[11px] font-medium text-[#6c5260]">
                Progres {activeTab === 'pagi' ? 'Dzikir Pagi' : 'Dzikir Petang'}
              </p>
              <p className="font-display text-base md:text-lg font-semibold text-[#be416a] tabular-nums">
                {completedDzikirCount} / {dzikirList.length} Bacaan
              </p>
            </div>
          )}
        </div>

        {/* Tabs & Teman Langkah Action */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Pilih kategori bacaan"
            className="grid w-full grid-cols-3 rounded-full border border-[#ebd9e0] bg-white p-1 sm:inline-flex sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pagi'}
              onClick={() => handleTabChange('pagi')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-xs ${
                activeTab === 'pagi'
                  ? 'bg-[#be416a] text-white shadow-sm'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <SunHorizon size={15} className="hidden sm:block shrink-0" aria-hidden="true" />
              <span className="truncate">Dzikir Pagi</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'petang'}
              onClick={() => handleTabChange('petang')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-xs ${
                activeTab === 'petang'
                  ? 'bg-[#be416a] text-white shadow-sm'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <MoonStars size={15} className="hidden sm:block shrink-0" aria-hidden="true" />
              <span className="truncate">Dzikir Petang</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'doa'}
              onClick={() => handleTabChange('doa')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-semibold transition-colors sm:px-4 sm:py-1.5 sm:text-xs ${
                activeTab === 'doa'
                  ? 'bg-[#be416a] text-white shadow-sm'
                  : 'text-[#6c5260] hover:text-[#be416a]'
              }`}
            >
              <HandsPraying size={15} className="hidden sm:block shrink-0" aria-hidden="true" />
              <span className="truncate">Kumpulan Doa</span>
            </button>
          </div>

          {user && matchingLjAmalan && (
            <button
              type="button"
              disabled={matchingLjAmalan.isCompleted || markLjMutation.isPending}
              onClick={() => markLjMutation.mutate()}
              className={`w-full justify-center sm:w-auto ${
                matchingLjAmalan.isCompleted
                  ? 'btn-outline text-xs px-4 py-2 !border-emerald-300 !text-emerald-700'
                  : 'btn-primary text-xs px-4 py-2'
              }`}
            >
              {matchingLjAmalan.isCompleted ? (
                <>
                  <CheckCircle size={15} weight="fill" aria-hidden="true" />
                  <span>Sudah Selesai di Teman Langkah</span>
                </>
              ) : (
                <>
                  <Sparkle size={15} weight="fill" aria-hidden="true" />
                  <span>Tandai Selesai di Teman Langkah</span>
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
                onChange={(e) => {
                  setSearch(e.target.value);
                  setDoaPage(1);
                }}
                placeholder="Cari doa atau artinya..."
                className="input-pill pl-11"
              />
            </div>

            <div className="sm:w-72">
              <select
                aria-label="Filter kategori doa"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setDoaPage(1);
                }}
                className="input-pill w-full"
              >
                <option value="ALL">
                  Semua Kategori{totalAllDoa > 0 ? ` (${totalAllDoa} Doa)` : ''}
                </option>
                {doaGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingDoa ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-52 animate-pulse rounded-3xl border border-[#ebd9e0] bg-white"
                />
              ))}
            </div>
          ) : errorDoa ? (
            <div className="card text-center space-y-3">
              <p className="text-sm text-[#6c5260]">
                Gagal memuat kumpulan doa dari EQuran.id. Periksa koneksi
                internetmu lalu coba lagi.
              </p>
              <button
                type="button"
                onClick={() => void refetchDoa()}
                className="btn-outline text-xs px-5 py-2"
              >
                Coba Lagi
              </button>
            </div>
          ) : paginatedDoa.length === 0 ? (
            <div className="card text-center text-sm text-[#6c5260]">
              Tidak ada doa yang cocok dengan pencarianmu.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6c5260]">
                <span>
                  Menampilkan{' '}
                  <strong className="text-[#2b1722]">
                    {(safeDoaPage - 1) * DOA_PER_PAGE + 1}–
                    {Math.min(safeDoaPage * DOA_PER_PAGE, doaTotal)}
                  </strong>{' '}
                  dari <strong className="text-[#2b1722]">{doaTotal}</strong>{' '}
                  doa {fetchingDoa ? '· Memuat...' : ''}
                </span>
                <span>
                  Halaman {safeDoaPage} / {totalDoaPages}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {paginatedDoa.map((doa) => {
                  const doaKey = `equran-doa-${doa.id}`;
                  return (
                    <article
                      key={doa.id}
                      className="card flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="tag text-[11px]">{doa.grup}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(
                                doaKey,
                                doa.nama,
                                doa.ar,
                                doa.tr,
                                doa.idn,
                                doa.tentang || doa.grup,
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-[#f6ede9] px-2.5 py-1 text-xs font-medium text-[#6c5260] hover:text-[#be416a] shrink-0"
                          >
                            {copiedId === doaKey ? (
                              <Check size={13} className="text-emerald-600" />
                            ) : (
                              <Copy size={13} />
                            )}
                            <span>{copiedId === doaKey ? 'Tersalin' : 'Salin'}</span>
                          </button>
                        </div>

                        <h2 className="mt-3 font-display text-lg font-semibold text-[#2b1722]">
                          {doa.nama}
                        </h2>

                        <p
                          dir="rtl"
                          className="font-arabic mt-4 text-right text-2xl leading-[2.2] text-[#2b1722]"
                        >
                          {doa.ar}
                        </p>
                        <p className="mt-3 text-sm italic text-[#982d50]">
                          {doa.tr}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#6c5260]">
                          {doa.idn}
                        </p>
                      </div>

                      {doa.tentang && (
                        <p className="mt-4 pt-3 border-t border-[#ebd9e0]/60 text-xs leading-relaxed text-[#6c5260] whitespace-pre-line">
                          {doa.tentang}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>

              {totalDoaPages > 1 && (
                <nav
                  aria-label="Navigasi halaman kumpulan doa"
                  className="flex flex-wrap items-center justify-center gap-2 pt-2"
                >
                  <button
                    type="button"
                    disabled={safeDoaPage <= 1}
                    onClick={() => goToDoaPage(safeDoaPage - 1)}
                    className="btn-outline text-xs px-4 py-2 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>

                  {Array.from({ length: totalDoaPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === totalDoaPages ||
                        Math.abs(p - safeDoaPage) <= 1,
                    )
                    .reduce<Array<number | 'ellipsis'>>((acc, p, idx, arr) => {
                      if (idx > 0 && p - (arr[idx - 1] ?? 0) > 1) {
                        acc.push('ellipsis');
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span
                          key={`e-${idx}`}
                          className="px-1.5 text-xs text-[#6c5260]"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => goToDoaPage(item)}
                          className={`h-9 min-w-[2.25rem] rounded-full px-3 text-xs font-semibold transition-colors ${
                            item === safeDoaPage
                              ? 'bg-[#be416a] text-white shadow-sm'
                              : 'border border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a] hover:text-[#be416a]'
                          }`}
                        >
                          {item}
                        </button>
                      ),
                    )}

                  <button
                    type="button"
                    disabled={safeDoaPage >= totalDoaPages}
                    onClick={() => goToDoaPage(safeDoaPage + 1)}
                    className="btn-outline text-xs px-4 py-2 disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
