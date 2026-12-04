import { BookmarkSimple, MagnifyingGlass } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllSurahs, getLastReadBookmark } from './quranApi';

type RevelationFilter = 'ALL' | 'Mekah' | 'Madinah';

export function QuranListPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RevelationFilter>('ALL');
  const bookmark = getLastReadBookmark();

  const {
    data: surahs = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['quran', 'surahs'],
    queryFn: fetchAllSurahs,
    staleTime: 1000 * 60 * 60 * 24,
  });

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return surahs.filter((s) => {
      const matchFilter = filter === 'ALL' || s.tempatTurun === filter;
      if (!matchFilter) return false;
      if (!q) return true;
      return (
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q
      );
    });
  }, [surahs, search, filter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Search */}
      <section className="card bg-petal-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="section-label">Mushaf Digital</span>
            <h1 className="font-display text-xl font-semibold text-[#2b1722] sm:text-4xl">
              Al-Qur&apos;an Al-Karim
            </h1>
            <p className="mt-1.5 text-sm text-[#6c5260]">
              114 surah lengkap dengan teks Arab, terjemahan Indonesia, dan audio
              murottal.
            </p>
          </div>

          {bookmark && (
            <Link
              to={`/quran/${bookmark.surahNumber}#ayat-${bookmark.ayahNumber}`}
              className="inline-flex items-center gap-3 rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3 shadow-sm hover:border-[#be416a]/40 transition-colors"
            >
              <span className="feature-icon !w-10 !h-10 !rounded-xl">
                <BookmarkSimple size={18} weight="fill" />
              </span>
              <div className="text-left">
                <p className="text-[11px] font-medium text-[#6c5260]">
                  Terakhir Dibaca
                </p>
                <p className="text-sm font-semibold text-[#2b1722]">
                  {bookmark.surahName} · Ayat {bookmark.ayahNumber}
                </p>
              </div>
            </Link>
          )}
        </div>

        {/* Search & Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c5260]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama surah, arti, atau nomor (misal: Al-Kahfi, 18)..."
              className="input-pill pl-11"
            />
          </div>

          <div className="inline-flex justify-between rounded-full border border-[#ebd9e0] bg-white p-1">
            {[
              { id: 'ALL', label: 'Semua' },
              { id: 'Mekah', label: 'Makkiyah' },
              { id: 'Madinah', label: 'Madaniyah' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as RevelationFilter)}
                className={`rounded-full px-3.5 py-1.5 text-xs w-full font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Surah Grid */}
      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-3xl border border-rose-100 bg-white"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
            <p className="text-sm text-[#6c5260]">
              Gagal memuat daftar surah. Periksa koneksi internet Anda.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-full bg-[#be416a] hover:bg-[#982d50] transition-colors px-5 py-2 text-sm font-semibold text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : filteredSurahs.length === 0 ? (
          <div className="rounded-3xl border border-rose-100 bg-white p-8 text-center text-sm text-[#6c5260]">
            Surah tidak ditemukan untuk kata kunci &ldquo;{search}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSurahs.map((surah) => (
              <Link
                key={surah.nomor}
                to={`/quran/${surah.nomor}`}
                className="group flex items-center justify-between gap-3 rounded-3xl border border-rose-100 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-soft"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush-50 text-sm font-semibold text-rose-700 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                    {surah.nomor}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold text-[#2b1722]">
                      {surah.namaLatin}
                    </h2>
                    <p className="truncate text-xs text-[#6c5260]">
                      {surah.arti} · {surah.jumlahAyat} Ayat
                    </p>
                  </div>
                </div>

                <span className="font-arabic text-2xl text-rose-900 shrink-0">
                  {surah.nama}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
