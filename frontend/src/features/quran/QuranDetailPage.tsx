import {
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  Check,
  Copy,
  Notebook,
  Pause,
  Play,
  SpeakerHigh,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { ShareButton } from '../../components/ui/ShareModal';
import { useAudioPlayerStore } from '../../stores/audioPlayerStore';
import {
  fetchSurahDetail,
  getLastReadBookmark,
  saveLastReadBookmark,
} from './quranApi';
import { QARI_OPTIONS } from './quranTypes';

type FontSizeKey = 'sm' | 'md' | 'lg' | 'xl';
type ViewMode = 'list' | 'mushaf';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicDigits(num: number): string {
  return String(num)
    .split('')
    .map((d) => ARABIC_DIGITS[Number(d)] ?? d)
    .join('');
}

const ARABIC_SIZE_CLASS: Record<FontSizeKey, string> = {
  sm: 'text-2xl leading-[2.2]',
  md: 'text-3xl leading-[2.35]',
  lg: 'text-4xl leading-[2.45]',
  xl: 'text-5xl leading-[2.5]',
};

export function QuranDetailPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const num = Number(surahNumber) || 1;
  const location = useLocation();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [fontSize, setFontSize] = useState<FontSizeKey>('md');
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [bookmarkedAyah, setBookmarkedAyah] = useState<number | null>(() => {
    const bm = getLastReadBookmark();
    return bm?.surahNumber === num ? bm.ayahNumber : null;
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { activeKey, qariId, isPlaying, setQariId, setPlayback } =
    useAudioPlayerStore();

  const {
    data: surah,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['quran', 'surah', num],
    queryFn: () => fetchSurahDetail(num),
    staleTime: 1000 * 60 * 60 * 24,
  });

  useEffect(() => {
    const bm = getLastReadBookmark();
    setBookmarkedAyah(bm?.surahNumber === num ? bm.ayahNumber : null);
  }, [num]);

  useEffect(() => {
    if (surah && location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [surah, location.hash]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      setPlayback(null, false);
    };
  }, [num, setPlayback]);

  const toggleAudio = (key: string, url?: string) => {
    if (!url || !audioRef.current) return;

    if (activeKey === key && isPlaying) {
      audioRef.current.pause();
      setPlayback(key, false);
      return;
    }

    if (audioRef.current.src !== url) {
      audioRef.current.src = url;
    }
    void audioRef.current.play();
    setPlayback(key, true);
  };

  const handleCopyAyah = async (
    ayahNumber: number,
    arab: string,
    indo: string,
  ) => {
    if (!surah) return;
    const text = `${arab}\n\n"${indo}"\n(QS. ${surah.namaLatin}: ${ayahNumber})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAyah(ayahNumber);
      setTimeout(() => setCopiedAyah(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleBookmark = (ayahNumber: number) => {
    if (!surah) return;
    saveLastReadBookmark({
      surahNumber: surah.nomor,
      surahName: surah.namaLatin,
      ayahNumber,
      updatedAt: new Date().toISOString(),
    });
    setBookmarkedAyah(ayahNumber);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="h-44 animate-pulse rounded-4xl bg-white border border-rose-100" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-3xl bg-white border border-rose-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !surah) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-sm text-[#6c5260]">Surah tidak dapat dimuat.</p>
        <Link
          to="/quran"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#be416a] hover:bg-[#982d50] transition-colors px-5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Daftar Surah</span>
        </Link>
      </div>
    );
  }

  const surahAudioKey = `surah-${surah.nomor}`;
  const isSurahPlaying = activeKey === surahAudioKey && isPlaying;
  const showBismillah = surah.nomor !== 1 && surah.nomor !== 9;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <SeoHead
        title={`Surah ${surah.namaLatin} (${surah.arti})`}
        description={`Baca Surah ${surah.namaLatin} (${surah.jumlahAyat} ayat) lengkap dengan terjemahan Indonesia, latin, dan murottal audio di Temani Hati.`}
      />
      <audio
        ref={audioRef}
        onEnded={() => setPlayback(null, false)}
        onPause={() => setPlayback(activeKey, false)}
      />

      <div className="mb-4 flex items-center justify-between">
        <Link
          to="/quran"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 hover:underline"
        >
          <ArrowLeft size={16} />
          <span>Semua Surah</span>
        </Link>
      </div>

      {/* Surah Header */}
      <section className="card bg-petal-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#be416a]">
              Surah ke-{surah.nomor} · {surah.tempatTurun} · {surah.jumlahAyat} Ayat
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#2b1722]">
              {surah.namaLatin}
            </h1>
            <p className="text-sm text-[#6c5260]">{surah.arti}</p>
          </div>
          <div className="flex items-center gap-3">
            <p className="font-arabic text-4xl text-[#982d50]">{surah.nama}</p>
            <ShareButton
              iconOnly
              title={`Surah ${surah.namaLatin} (${surah.arti})`}
              description={`Baca dan dengarkan Al-Qur'an Surah ${surah.namaLatin} di Temani Hati`}
              label="Bagikan Surah"
            />
          </div>
        </div>

        {/* Audio & Display Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ebd9e0] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleAudio(surahAudioKey, surah.audioFull[qariId])
              }
              className="btn-primary text-xs px-4 py-2"
            >
              {isSurahPlaying ? (
                <Pause size={15} weight="fill" />
              ) : (
                <Play size={15} weight="fill" />
              )}
              <span>{isSurahPlaying ? 'Jeda Surah' : 'Putar Full Surah'}</span>
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ebd9e0] bg-white px-3 py-1.5 text-xs">
              <SpeakerHigh size={14} className="text-[#be416a]" />
              <select
                aria-label="Pilih Qari"
                value={qariId}
                onChange={(e) => {
                  audioRef.current?.pause();
                  setPlayback(null, false);
                  setQariId(e.target.value);
                }}
                className="bg-transparent text-xs font-medium text-[#2b1722] focus:outline-none"
              >
                {QARI_OPTIONS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle: List vs Mushaf */}
            <div className="inline-flex rounded-full border border-[#ebd9e0] bg-white p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`rounded-full px-3 py-1 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mushaf')}
                className={`rounded-full px-3 py-1 transition-colors ${
                  viewMode === 'mushaf'
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                Mushaf (Ayat Saja)
              </button>
            </div>

            <div className="inline-flex rounded-full border border-[#ebd9e0] bg-white p-0.5 text-[11px] font-semibold">
              {(['sm', 'md', 'lg', 'xl'] as FontSizeKey[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`rounded-full px-2.5 py-1 uppercase ${
                    fontSize === sz
                      ? 'bg-[#be416a] text-white'
                      : 'text-[#6c5260] hover:text-[#be416a]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {viewMode === 'list' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowLatin((v) => !v)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    showLatin
                      ? 'border-[#be416a]/40 bg-[#f6ede9] text-[#982d50]'
                      : 'border-[#ebd9e0] bg-white text-[#6c5260]'
                  }`}
                >
                  Latin
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    showTranslation
                      ? 'border-[#be416a]/40 bg-[#f6ede9] text-[#982d50]'
                      : 'border-[#ebd9e0] bg-white text-[#6c5260]'
                  }`}
                >
                  Terjemahan
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Bismillah */}
      {showBismillah && (
        <div className="mt-6 rounded-3xl border border-rose-100 bg-white py-5 text-center shadow-card">
          <p className="font-arabic text-3xl text-rose-900">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
        </div>
      )}

      {/* Ayah Display: Flowing Inline Mushaf Mode vs List Mode */}
      {viewMode === 'mushaf' ? (
        <section className="card mt-6 p-6 sm:p-10">
          <p className="mb-4 text-center text-xs text-[#6c5260]">
            Ketuk ayat mana saja untuk memutar atau menjeda audio murottal.
          </p>
          <div
            dir="rtl"
            className={`font-arabic text-justify leading-[2.85] text-[#2b1722] ${ARABIC_SIZE_CLASS[fontSize]}`}
          >
            {surah.ayat.map((ayah) => {
              const ayahKey = `ayah-${surah.nomor}-${ayah.nomorAyat}`;
              const isAyahPlaying = activeKey === ayahKey && isPlaying;

              return (
                <span
                  key={ayah.nomorAyat}
                  id={`ayat-${ayah.nomorAyat}`}
                  onClick={() => toggleAudio(ayahKey, ayah.audio[qariId])}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleAudio(ayahKey, ayah.audio[qariId]);
                    }
                  }}
                  className={`cursor-pointer rounded-lg px-1 transition-colors hover:bg-[#f6ede9] ${
                    isAyahPlaying ? 'bg-[#f6ede9] text-[#be416a]' : ''
                  }`}
                >
                  {ayah.teksArab}{' '}
                  <span className="inline-block px-1 text-[#be416a] select-none">
                    ﴿{toArabicDigits(ayah.nomorAyat)}﴾
                  </span>{' '}
                </span>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {surah.ayat.map((ayah) => {
            const ayahKey = `ayah-${surah.nomor}-${ayah.nomorAyat}`;
            const isAyahPlaying = activeKey === ayahKey && isPlaying;
            const isBookmarked = bookmarkedAyah === ayah.nomorAyat;

            return (
              <article
                key={ayah.nomorAyat}
                id={`ayat-${ayah.nomorAyat}`}
                className={`rounded-3xl border bg-white p-5 shadow-card transition-colors sm:p-6 ${
                  isBookmarked
                    ? 'border-rose-400 ring-1 ring-rose-200'
                    : 'border-rose-100'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-50 pb-3">
                  <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-full bg-blush-50 px-2.5 text-xs font-semibold text-rose-800">
                    {surah.nomor}:{ayah.nomorAyat}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleAudio(ayahKey, ayah.audio[qariId])}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        isAyahPlaying
                          ? 'bg-rose-500 text-white'
                          : 'bg-blush-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      {isAyahPlaying ? (
                        <Pause size={13} weight="fill" />
                      ) : (
                        <Play size={13} weight="fill" />
                      )}
                      <span>{isAyahPlaying ? 'Jeda' : 'Dengar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyAyah(
                          ayah.nomorAyat,
                          ayah.teksArab,
                          ayah.teksIndonesia,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-2.5 py-1 text-xs font-medium text-[#6c5260] hover:bg-rose-100 hover:text-rose-800"
                    >
                      {copiedAyah === ayah.nomorAyat ? (
                        <Check size={13} className="text-emerald-600" />
                      ) : (
                        <Copy size={13} />
                      )}
                      <span>
                        {copiedAyah === ayah.nomorAyat ? 'Tersalin' : 'Salin'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBookmark(ayah.nomorAyat)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        isBookmarked
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-blush-50 text-[#6c5260] hover:bg-rose-100 hover:text-rose-800'
                      }`}
                    >
                      <BookmarkSimple
                        size={13}
                        weight={isBookmarked ? 'fill' : 'regular'}
                      />
                      <span>{isBookmarked ? 'Ditandai' : 'Tandai'}</span>
                    </button>

                    <Link
                      to={`/tadabbur?surah=${surah.nomor}&ayah=${ayah.nomorAyat}`}
                      className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-2.5 py-1 text-xs font-medium text-[#6c5260] hover:bg-rose-100 hover:text-rose-800"
                    >
                      <Notebook size={13} />
                      <span>Tadabbur</span>
                    </Link>
                  </div>
                </div>

                <p
                  className={`font-arabic mt-5 text-right text-[#2b1722] ${ARABIC_SIZE_CLASS[fontSize]}`}
                >
                  {ayah.teksArab}
                </p>

                {showLatin && (
                  <p className="mt-4 text-sm italic text-rose-800/90">
                    {ayah.teksLatin}
                  </p>
                )}

                {showTranslation && (
                  <p className="mt-2 text-sm leading-relaxed text-[#6c5260]">
                    {ayah.teksIndonesia}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Prev / Next Surah Navigation */}
      <div className="mt-8 flex items-center justify-between gap-4">
        {surah.suratSebelumnya ? (
          <Link
            to={`/quran/${surah.suratSebelumnya.nomor}`}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-medium text-rose-800 hover:bg-rose-50"
          >
            <ArrowLeft size={16} />
            <span>{surah.suratSebelumnya.namaLatin}</span>
          </Link>
        ) : (
          <div />
        )}

        {surah.suratSelanjutnya && (
          <Link
            to={`/quran/${surah.suratSelanjutnya.nomor}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#be416a] hover:bg-[#982d50] transition-colors px-5 py-2.5 text-sm font-semibold text-white shadow-soft"
          >
            <span>{surah.suratSelanjutnya.namaLatin}</span>
            <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
