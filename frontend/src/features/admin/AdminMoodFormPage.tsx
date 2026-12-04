import { ArrowLeft, BookOpenText } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchAllSurahs, fetchSurahDetail } from '../quran/quranApi';
import {
  createAdminMoodQuoteApi,
  fetchAdminMoodQuotes,
  updateAdminMoodQuoteApi,
  type KabarHatiMoodKey,
} from './adminApi';

export function AdminMoodFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [mood, setMood] = useState<KabarHatiMoodKey>('HAPPY');
  const [motivationText, setMotivationText] = useState('');
  const [hadithText, setHadithText] = useState('');
  const [hadithSource, setHadithSource] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ayat Al-Qur'an picker state
  const [showAyatPicker, setShowAyatPicker] = useState(false);
  const [selectedSurah, setSelectedSurah] = useState<number>(94); // Al-Insyirah
  const [selectedAyat, setSelectedAyat] = useState<number>(5);

  const { data: quotes = [] } = useQuery({
    queryKey: ['admin', 'mood-quotes'],
    queryFn: () => fetchAdminMoodQuotes(),
    enabled: isEdit,
  });

  const { data: surahs = [], isLoading: loadingSurahs } = useQuery({
    queryKey: ['quran', 'surahs'],
    queryFn: fetchAllSurahs,
    enabled: showAyatPicker,
    staleTime: 1000 * 60 * 60 * 24,
  });

  const { data: surahDetail, isLoading: loadingSurahDetail } = useQuery({
    queryKey: ['quran', 'surah', selectedSurah],
    queryFn: () => fetchSurahDetail(selectedSurah),
    enabled: showAyatPicker && selectedSurah > 0,
    staleTime: 1000 * 60 * 60 * 24,
  });

  useEffect(() => {
    if (isEdit && quotes.length > 0) {
      const found = quotes.find((q) => q.id === id);
      if (found) {
        setMood(found.mood);
        setMotivationText(found.motivationText);
        setHadithText(found.hadithText);
        setHadithSource(found.hadithSource);
        setIsActive(found.isActive);
      }
    }
  }, [isEdit, quotes, id]);

  const currentAyatObj = surahDetail?.ayat.find(
    (a) => a.nomorAyat === selectedAyat,
  );

  function applyAyat(mode: 'append' | 'replace') {
    if (!surahDetail || !currentAyatObj) return;
    const ayatQuote = `"${currentAyatObj.teksIndonesia}"`;
    const ayatRef = `QS. ${surahDetail.namaLatin}: ${currentAyatObj.nomorAyat}`;

    if (mode === 'replace' || !hadithText.trim()) {
      setHadithText(ayatQuote);
      setHadithSource(ayatRef);
    } else {
      setHadithText((prev) => `${prev.trim()}\n\n${ayatQuote}`);
      setHadithSource((prev) =>
        prev.trim() ? `${prev.trim()} · ${ayatRef}` : ayatRef,
      );
    }
    setShowAyatPicker(false);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        mood,
        motivationText,
        hadithText,
        hadithSource,
        isActive,
      };
      if (isEdit) {
        return updateAdminMoodQuoteApi(id!, payload);
      }
      return createAdminMoodQuoteApi(payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'mood-quotes'] });
      navigate('/temanimin/moods');
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        to="/temanimin/moods"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={15} /> Kembali ke Tabel Konten Mood
      </Link>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
      >
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? 'Edit Konten Mood' : 'Tambah Konten Mood Baru'}
        </h1>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Mood
          </label>
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value as KabarHatiMoodKey)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="HAPPY">HAPPY</option>
            <option value="SAD">SAD</option>
            <option value="ANXIOUS">ANXIOUS</option>
            <option value="ANGRY">ANGRY</option>
            <option value="TIRED">TIRED</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Pesan Motivasi
          </label>
          <textarea
            rows={3}
            required
            value={motivationText}
            onChange={(e) => setMotivationText(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-gray-700">
              Teks Hadits / Ayat Al-Qur&apos;an
            </label>
            <button
              type="button"
              onClick={() => setShowAyatPicker((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
            >
              <BookOpenText size={13} />
              <span>
                {showAyatPicker ? 'Tutup Pemilih Ayat' : 'Tambah Ayat Al-Qur\'an'}
              </span>
            </button>
          </div>

          {showAyatPicker && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Surah
                  </label>
                  <select
                    value={selectedSurah}
                    disabled={loadingSurahs}
                    onChange={(e) => {
                      setSelectedSurah(Number(e.target.value));
                      setSelectedAyat(1);
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {surahs.length === 0 ? (
                      <option value={selectedSurah}>Surah {selectedSurah}</option>
                    ) : (
                      surahs.map((s) => (
                        <option key={s.nomor} value={s.nomor}>
                          {s.nomor}. {s.namaLatin} ({s.jumlahAyat} ayat)
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    Ayat
                  </label>
                  <select
                    value={selectedAyat}
                    disabled={loadingSurahDetail || !surahDetail}
                    onChange={(e) => setSelectedAyat(Number(e.target.value))}
                    className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {surahDetail ? (
                      surahDetail.ayat.map((a) => (
                        <option key={a.nomorAyat} value={a.nomorAyat}>
                          Ayat {a.nomorAyat}
                        </option>
                      ))
                    ) : (
                      <option value={selectedAyat}>Ayat {selectedAyat}</option>
                    )}
                  </select>
                </div>
              </div>

              {loadingSurahDetail ? (
                <p className="text-xs text-gray-500">Memuat teks ayat...</p>
              ) : currentAyatObj ? (
                <div className="rounded-lg border border-gray-200 bg-white p-3 space-y-2">
                  <p className="text-xs leading-relaxed text-gray-800 italic">
                    &ldquo;{currentAyatObj.teksIndonesia}&rdquo;
                  </p>
                  <p className="text-[11px] font-semibold text-rose-700">
                    QS. {surahDetail?.namaLatin}: {currentAyatObj.nomorAyat}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => applyAyat('append')}
                      className="rounded-lg bg-rose-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-800"
                    >
                      Sisipkan ke Teks
                    </button>
                    <button
                      type="button"
                      onClick={() => applyAyat('replace')}
                      className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Ganti dengan Ayat Ini
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <textarea
            rows={4}
            required
            value={hadithText}
            onChange={(e) => setHadithText(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Tulis teks hadits, ayat Al-Qur'an, atau keduanya..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Sumber (Hadits / Ayat)
          </label>
          <input
            type="text"
            required
            value={hadithSource}
            onChange={(e) => setHadithSource(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="HR. Muslim atau QS. Al-Insyirah: 5"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-gray-300 text-rose-600"
          />
          Aktifkan konten ini
        </label>

        {errorMsg && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Konten Mood'}
          </button>
        </div>
      </form>
    </div>
  );
}
