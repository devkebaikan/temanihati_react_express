import {
  BookOpenText,
  GlobeHemisphereWest,
  LockSimple,
  Moon,
  PencilSimple,
  Plus,
  Star,
  Sun,
  Trash,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getLocalDateString } from '../../lib/date';
import { useAuthStore } from '../../stores/authStore';
import { fetchAllSurahs } from '../quran/quranApi';
import {
  createTadabburApi,
  deleteTadabburApi,
  fetchMyTadabbur,
  fetchPublicTadabbur,
  updateTadabburApi,
  type AyahRef,
  type TadabburEntry,
  type TadabburStatus,
  type TadabburVisibility,
} from './tadabburApi';

type TabKey = 'mine' | 'public';

export function TadabburPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabKey>('mine');
  const [nightMode, setNightMode] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TadabburEntry | null>(null);
  const [starToast, setStarToast] = useState(false);

  // Form states
  const [ayahRefs, setAyahRefs] = useState<AyahRef[]>([
    { surahNumber: 1, surahName: 'Al-Fatihah', startAyah: 1, endAyah: 7 },
  ]);
  const [content, setContent] = useState('');
  const [whatToCarry, setWhatToCarry] = useState('');
  const [visibility, setVisibility] = useState<TadabburVisibility>('PRIVATE');
  const [formError, setFormError] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { user, accessToken, setSession } = useAuthStore();

  const { data: surahs = [] } = useQuery({
    queryKey: ['quran', 'surahs'],
    queryFn: fetchAllSurahs,
    staleTime: 1000 * 60 * 60 * 24,
  });

  const { data: myEntries = [], isLoading: loadingMine } = useQuery({
    queryKey: ['tadabbur', 'mine'],
    queryFn: fetchMyTadabbur,
  });

  const { data: publicEntries = [], isLoading: loadingPublic } = useQuery({
    queryKey: ['tadabbur', 'public'],
    queryFn: fetchPublicTadabbur,
  });

  // Pre-fill from Mushaf (?surah=X&ayah=Y)
  useEffect(() => {
    const surahParam = Number(searchParams.get('surah'));
    const ayahParam = Number(searchParams.get('ayah'));
    if (surahParam >= 1 && surahParam <= 114) {
      const found = surahs.find((s) => s.nomor === surahParam);
      const surahName = found?.namaLatin ?? `Surah ${surahParam}`;
      const ayah = ayahParam >= 1 ? ayahParam : 1;
      setEditingEntry(null);
      setAyahRefs([
        { surahNumber: surahParam, surahName, startAyah: ayah, endAyah: ayah },
      ]);
      setContent('');
      setWhatToCarry('');
      setVisibility('PRIVATE');
      setShowEditor(true);
    }
  }, [searchParams, surahs]);

  const invalidateTadabbur = () => {
    void queryClient.invalidateQueries({ queryKey: ['tadabbur'] });
  };

  const saveMutation = useMutation({
    mutationFn: async (status: TadabburStatus) => {
      const payload = {
        ayahRefs,
        content: content.trim(),
        whatToCarry: whatToCarry.trim() || null,
        visibility,
        status,
        localDate: getLocalDateString(),
      };
      if (editingEntry) {
        return updateTadabburApi(editingEntry.id, payload);
      }
      return createTadabburApi(payload);
    },
    onSuccess: (res) => {
      if (res.data.starAwarded) {
        setStarToast(true);
        setTimeout(() => setStarToast(false), 4500);
        if (user && accessToken) {
          setSession(
            { ...user, starBalance: (user.starBalance ?? 0) + 3 },
            accessToken,
          );
        }
      }
      setShowEditor(false);
      setEditingEntry(null);
      setSearchParams({});
      invalidateTadabbur();
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTadabburApi(id),
    onSuccess: invalidateTadabbur,
  });

  const openNewEditor = () => {
    setEditingEntry(null);
    setAyahRefs([
      { surahNumber: 18, surahName: 'Al-Kahfi', startAyah: 10, endAyah: 10 },
    ]);
    setContent('');
    setWhatToCarry('');
    setVisibility('PRIVATE');
    setFormError(null);
    setShowEditor(true);
  };

  const openEditEditor = (entry: TadabburEntry) => {
    setEditingEntry(entry);
    setAyahRefs(
      entry.ayahRefs.length > 0
        ? entry.ayahRefs
        : [{ surahNumber: 1, surahName: 'Al-Fatihah', startAyah: 1, endAyah: 1 }],
    );
    setContent(entry.content);
    setWhatToCarry(entry.whatToCarry ?? '');
    setVisibility(entry.visibility);
    setFormError(null);
    setShowEditor(true);
  };

  const addAyahRange = () => {
    if (ayahRefs.length >= 10) return;
    setAyahRefs((prev) => [
      ...prev,
      { surahNumber: 1, surahName: 'Al-Fatihah', startAyah: 1, endAyah: 1 },
    ]);
  };

  const updateAyahRange = (idx: number, patch: Partial<AyahRef>) => {
    setAyahRefs((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );
  };

  const removeAyahRange = (idx: number) => {
    if (ayahRefs.length <= 1) return;
    setAyahRefs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = (status: TadabburStatus) => {
    setFormError(null);
    if (content.trim().length < 10) {
      setFormError('Catatan tadabbur minimal 10 karakter.');
      return;
    }
    saveMutation.mutate(status);
  };

  const cardBg = nightMode
    ? 'border-[#3d2633] bg-[#24151e] text-[#f6ede9]'
    : 'border-rose-100 bg-white text-[#2b1722]';
  const mutedText = nightMode ? 'text-[#c9b2be]' : 'text-[#6c5260]';

  return (
    <div
      className={`space-y-6 rounded-4xl transition-colors ${
        nightMode ? 'bg-[#1a0f15] p-4 sm:p-6 text-[#f6ede9]' : ''
      }`}
    >
      {starToast && (
        <div className="flex items-center gap-2 rounded-2xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm font-medium text-cream-900 shadow-card">
          <Star size={18} weight="fill" className="text-cream-500" />
          <span>
            MasyaAllah! Tadabbur publikmu (&ge;100 karakter) meraih +3 Bintang hari ini!
          </span>
        </div>
      )}

      {/* Header */}
      <section
        className={`card ${
          nightMode
            ? '!border-[#3d2633] !bg-[#24151e]'
            : 'bg-petal-soft'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Ruang Tadabbur</span>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">
              Perjalanan Tadabbur
            </h1>
            <p className={`mt-1 text-sm ${mutedText}`}>
              Catat perenungan ayat Al-Qur&apos;an secara pribadi atau bagikan ke
              komunitas untuk +3 Bintang/hari.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNightMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                nightMode
                  ? 'border-[#4c3040] bg-[#2e1b26] text-cream-200'
                  : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a]'
              }`}
            >
              {nightMode ? <Sun size={15} /> : <Moon size={15} />}
              <span>{nightMode ? 'Mode Terang' : 'Nyalakan Mode Malam'}</span>
            </button>

            <button
              type="button"
              onClick={openNewEditor}
              className="btn-primary text-xs px-4 py-2"
            >
              <Plus size={15} />
              <span>Tulis Tadabbur</span>
            </button>
          </div>
        </div>
      </section>

      {/* Editor Panel */}
      {showEditor && (
        <section className={`rounded-3xl border p-6 shadow-soft ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">
              {editingEntry ? 'Edit Catatan Tadabbur' : 'Tulis Tadabbur Baru'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowEditor(false);
                setSearchParams({});
              }}
              className="rounded-full p-1.5 hover:bg-rose-500/10"
              aria-label="Tutup editor"
            >
              <X size={18} />
            </button>
          </div>

          {formError && (
            <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {formError}
            </div>
          )}

          {/* Ayat References (Max 10) */}
          <div className="mt-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-rose-500">
                Ayat Rujukan ({ayahRefs.length}/10)
              </label>
              {ayahRefs.length < 10 && (
                <button
                  type="button"
                  onClick={addAyahRange}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline"
                >
                  <Plus size={13} />
                  <span>Tambah Rujukan</span>
                </button>
              )}
            </div>

            {ayahRefs.map((ref, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
              >
                <select
                  value={ref.surahNumber}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    const found = surahs.find((s) => s.nomor === num);
                    updateAyahRange(idx, {
                      surahNumber: num,
                      surahName: found?.namaLatin ?? `Surah ${num}`,
                    });
                  }}
                  className={`sm:col-span-6 rounded-2xl border px-3 py-2 text-sm ${
                    nightMode
                      ? 'border-[#4c3040] bg-[#1a0f15] text-[#f6ede9]'
                      : 'border-rose-200 bg-blush-50/40 text-[#2b1722]'
                  }`}
                >
                  {surahs.length > 0 ? (
                    surahs.map((s) => (
                      <option key={s.nomor} value={s.nomor}>
                        {s.nomor}. {s.namaLatin}
                      </option>
                    ))
                  ) : (
                    <option value={ref.surahNumber}>
                      {ref.surahNumber}. {ref.surahName}
                    </option>
                  )}
                </select>

                <input
                  type="number"
                  min={1}
                  max={286}
                  value={ref.startAyah}
                  onChange={(e) =>
                    updateAyahRange(idx, {
                      startAyah: Number(e.target.value) || 1,
                    })
                  }
                  placeholder="Ayat awal"
                  className={`sm:col-span-2 rounded-2xl border px-3 py-2 text-sm ${
                    nightMode
                      ? 'border-[#4c3040] bg-[#1a0f15] text-[#f6ede9]'
                      : 'border-rose-200 bg-blush-50/40 text-[#2b1722]'
                  }`}
                />

                <input
                  type="number"
                  min={1}
                  max={286}
                  value={ref.endAyah}
                  onChange={(e) =>
                    updateAyahRange(idx, {
                      endAyah: Number(e.target.value) || 1,
                    })
                  }
                  placeholder="Ayat akhir"
                  className={`sm:col-span-3 rounded-2xl border px-3 py-2 text-sm ${
                    nightMode
                      ? 'border-[#4c3040] bg-[#1a0f15] text-[#f6ede9]'
                      : 'border-rose-200 bg-blush-50/40 text-[#2b1722]'
                  }`}
                />

                {ayahRefs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAyahRange(idx)}
                    className="sm:col-span-1 flex justify-center text-rose-500 hover:text-rose-600"
                    aria-label="Hapus rujukan"
                  >
                    <Trash size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Reflection Text */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Catatan Tadabbur</label>
              <span className={`text-xs ${mutedText}`}>
                {content.trim().length} karakter{' '}
                {visibility === 'PUBLIC' &&
                  (content.trim().length >= 100
                    ? '· Memenuhi syarat +3 Bintang'
                    : '· Min. 100 karakter untuk +3 Bintang')}
              </span>
            </div>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Apa pesan atau hikmah yang menyentuh hatimu dari ayat ini?"
              className={`mt-1.5 w-full rounded-2xl border px-4 py-3 text-sm focus:border-rose-500 focus:outline-none ${
                nightMode
                  ? 'border-[#4c3040] bg-[#1a0f15] text-[#f6ede9]'
                  : 'border-rose-200 bg-blush-50/40 text-[#2b1722]'
              }`}
            />
          </div>

          {/* What to carry */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">
                Yang Ingin Saya Bawa (Opsional)
              </label>
              <span className={`text-xs ${mutedText}`}>
                {whatToCarry.length}/2000
              </span>
            </div>
            <textarea
              rows={2}
              maxLength={2000}
              value={whatToCarry}
              onChange={(e) => setWhatToCarry(e.target.value)}
              placeholder="Satu langkah nyata atau doa yang ingin diamalkan hari ini..."
              className={`mt-1.5 w-full rounded-2xl border px-4 py-2.5 text-sm focus:border-rose-500 focus:outline-none ${
                nightMode
                  ? 'border-[#4c3040] bg-[#1a0f15] text-[#f6ede9]'
                  : 'border-rose-200 bg-blush-50/40 text-[#2b1722]'
              }`}
            />
          </div>

          {/* Privacy & Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-rose-100/40 pt-4">
            <div className="inline-flex rounded-full border border-rose-200 p-0.5">
              <button
                type="button"
                onClick={() => setVisibility('PRIVATE')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  visibility === 'PRIVATE'
                    ? 'bg-rose-500 text-white'
                    : mutedText
                }`}
              >
                <LockSimple size={14} />
                <span>Hanya Saya</span>
              </button>
              <button
                type="button"
                onClick={() => setVisibility('PUBLIC')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  visibility === 'PUBLIC'
                    ? 'bg-rose-500 text-white'
                    : mutedText
                }`}
              >
                <GlobeHemisphereWest size={14} />
                <span>Komunitas</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saveMutation.isPending}
                onClick={() => handleSave('DRAFT')}
                className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Simpan Draf
              </button>
              <button
                type="button"
                disabled={saveMutation.isPending}
                onClick={() => handleSave('PUBLISHED')}
                className="rounded-full bg-cta-gradient px-5 py-2 text-xs font-semibold text-white shadow-soft"
              >
                {saveMutation.isPending ? 'Menyimpan...' : 'Publikasikan'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Tabs */}
      <div className="inline-flex rounded-full border border-rose-100 bg-white p-1 shadow-card">
        {[
          { id: 'mine', label: `Catatan Saya (${myEntries.length})` },
          { id: 'public', label: `Tadabbur Komunitas (${publicEntries.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as TabKey)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-rose-500 text-white'
                : 'text-[#6c5260] hover:text-rose-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Entries List */}
      {activeTab === 'mine' ? (
        loadingMine ? (
          <div className={`rounded-3xl border p-6 text-sm ${cardBg}`}>
            Memuat catatan tadabburmu...
          </div>
        ) : myEntries.length === 0 ? (
          <div className={`rounded-3xl border p-8 text-center text-sm ${cardBg}`}>
            Belum ada catatan tadabbur. Mulai tulis perenungan pertamamu!
          </div>
        ) : (
          <div className="space-y-4">
            {myEntries.map((entry) => (
              <article key={entry.id} className={`rounded-3xl border p-6 shadow-card ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.ayahRefs.map((ref, idx) => (
                      <Link
                        key={idx}
                        to={`/quran/${ref.surahNumber}#ayat-${ref.startAyah}`}
                        className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-3 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        <BookOpenText size={13} />
                        <span>
                          QS. {ref.surahName}: {ref.startAyah}
                          {ref.endAyah > ref.startAyah ? `–${ref.endAyah}` : ''}
                        </span>
                      </Link>
                    ))}
                    <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-medium text-cream-900">
                      {entry.status === 'DRAFT' ? 'Draf' : entry.visibility === 'PUBLIC' ? 'Komunitas' : 'Pribadi'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditEditor(entry)}
                      className="rounded-full p-1.5 text-rose-500 hover:bg-rose-500/10"
                      aria-label="Edit tadabbur"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(entry.id)}
                      className="rounded-full p-1.5 text-rose-500 hover:bg-rose-500/10"
                      aria-label="Hapus tadabbur"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">
                  {entry.content}
                </p>

                {entry.whatToCarry && (
                  <div
                    className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                      nightMode
                        ? 'border-[#4c3040] bg-[#1a0f15]'
                        : 'border-rose-100 bg-blush-50/50'
                    }`}
                  >
                    <p className="font-semibold text-rose-500">
                      Yang Ingin Saya Bawa:
                    </p>
                    <p className="mt-1">{entry.whatToCarry}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      ) : loadingPublic ? (
        <div className={`rounded-3xl border p-6 text-sm ${cardBg}`}>
          Memuat tadabbur komunitas...
        </div>
      ) : publicEntries.length === 0 ? (
        <div className={`rounded-3xl border p-8 text-center text-sm ${cardBg}`}>
          Belum ada tadabbur komunitas yang dipublikasikan.
        </div>
      ) : (
        <div className="space-y-4">
          {publicEntries.map((entry) => (
            <article key={entry.id} className={`rounded-3xl border p-6 shadow-card ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-xs font-semibold text-rose-800">
                    {(entry.user?.profile?.fullName ?? 'S').charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      {entry.user?.profile?.fullName ?? 'Sahabat TemaniHati'}
                    </p>
                    <p className={`text-[11px] ${mutedText}`}>
                      {new Date(entry.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {entry.ayahRefs.map((ref, idx) => (
                    <Link
                      key={idx}
                      to={`/quran/${ref.surahNumber}#ayat-${ref.startAyah}`}
                      className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-3 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                    >
                      <BookOpenText size={13} />
                      <span>
                        QS. {ref.surahName}: {ref.startAyah}
                        {ref.endAyah > ref.startAyah ? `–${ref.endAyah}` : ''}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">
                {entry.content}
              </p>

              {entry.whatToCarry && (
                <div
                  className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                    nightMode
                      ? 'border-[#4c3040] bg-[#1a0f15]'
                      : 'border-rose-100 bg-blush-50/50'
                  }`}
                >
                  <p className="font-semibold text-rose-500">
                    Hikmah yang Dibawa:
                  </p>
                  <p className="mt-1">{entry.whatToCarry}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
