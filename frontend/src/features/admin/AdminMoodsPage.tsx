import { Heart, PencilSimple, Plus, Trash, X } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  createAdminMoodQuoteApi,
  deleteAdminMoodQuoteApi,
  fetchAdminMoodQuotes,
  updateAdminMoodQuoteApi,
  type AdminMoodQuoteItem,
  type KabarHatiMoodKey,
} from './adminApi';

const MOOD_OPTIONS: Array<{ id: KabarHatiMoodKey; label: string; emoji: string }> = [
  { id: 'HAPPY', label: 'Senang', emoji: '😊' },
  { id: 'SAD', label: 'Sedih', emoji: '😢' },
  { id: 'ANXIOUS', label: 'Cemas', emoji: '😰' },
  { id: 'ANGRY', label: 'Marah', emoji: '😠' },
  { id: 'TIRED', label: 'Lelah', emoji: '😴' },
];

const MOOD_LABEL_MAP: Record<KabarHatiMoodKey, string> = {
  HAPPY: '😊 Senang',
  SAD: '😢 Sedih',
  ANXIOUS: '😰 Cemas',
  ANGRY: '😠 Marah',
  TIRED: '😴 Lelah',
};

export function AdminMoodsPage() {
  const [filterMood, setFilterMood] = useState<'ALL' | KabarHatiMoodKey>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AdminMoodQuoteItem | null>(null);

  const [mood, setMood] = useState<KabarHatiMoodKey>('HAPPY');
  const [motivationText, setMotivationText] = useState('');
  const [hadithText, setHadithText] = useState('');
  const [hadithSource, setHadithSource] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ['admin', 'mood-quotes', filterMood],
    queryFn: () =>
      fetchAdminMoodQuotes(filterMood === 'ALL' ? undefined : filterMood),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        mood,
        motivationText: motivationText.trim(),
        hadithText: hadithText.trim(),
        hadithSource: hadithSource.trim(),
        isActive,
      };
      if (editing) {
        return updateAdminMoodQuoteApi(editing.id, payload);
      }
      return createAdminMoodQuoteApi(payload);
    },
    onSuccess: () => {
      setShowModal(false);
      setEditing(null);
      setFeedback(
        editing
          ? 'Konten motivasi & hadits berhasil diperbarui.'
          : 'Konten motivasi & hadits baru berhasil ditambahkan.',
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'mood-quotes'] });
      void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminMoodQuoteApi(id),
    onSuccess: () => {
      setFeedback('Konten mood dihapus.');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'mood-quotes'] });
      void queryClient.invalidateQueries({ queryKey: ['light-journey'] });
    },
  });

  const openNew = () => {
    setEditing(null);
    setMood(filterMood === 'ALL' ? 'HAPPY' : filterMood);
    setMotivationText('');
    setHadithText('');
    setHadithSource('');
    setIsActive(true);
    setShowModal(true);
  };

  const openEdit = (q: AdminMoodQuoteItem) => {
    setEditing(q);
    setMood(q.mood);
    setMotivationText(q.motivationText);
    setHadithText(q.hadithText);
    setHadithSource(q.hadithSource);
    setIsActive(q.isActive);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Today&apos;s Mood</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Afirmasi &amp; Ayat Mood
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Kelola kalimat afirmasi dan ayat/hadits yang muncul saat member
              memilih suasana hatinya hari ini.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Plus size={16} />
            <span>Tambah Konten Mood</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterMood('ALL')}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filterMood === 'ALL'
                ? 'border-[#be416a] bg-[#be416a] text-white'
                : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a]/40'
            }`}
          >
            Semua Mood
          </button>
          {MOOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilterMood(opt.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterMood === opt.id
                  ? 'border-[#be416a] bg-[#be416a] text-white'
                  : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a]/40'
              }`}
            >
              {opt.emoji} {opt.label}
            </button>
          ))}
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3 text-xs font-medium text-[#982d50]">
          {feedback}
        </div>
      )}

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat konten mood...</div>
      ) : quotes.length === 0 ? (
        <div className="card text-center text-sm text-[#6c5260]">
          Belum ada konten motivasi &amp; hadits untuk kategori ini.
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((item) => (
            <article key={item.id} className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag text-[11px] inline-flex items-center gap-1">
                    <Heart size={12} weight="fill" />
                    {MOOD_LABEL_MAP[item.mood]}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}
                  >
                    {item.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="btn-outline text-xs px-3 py-1.5"
                  >
                    <PencilSimple size={14} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(item.id)}
                    className="rounded-full border border-[#ebd9e0] p-2 text-[#6c5260] hover:text-[#982d50]"
                    aria-label="Hapus konten mood"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#2b1722] font-medium">
                {item.motivationText}
              </p>

              <div className="rounded-xl border border-[#ebd9e0]/70 bg-[#faf6f4] p-3.5 space-y-1">
                <p className="text-xs italic leading-relaxed text-[#2b1722]">
                  {item.hadithText}
                </p>
                <p className="text-[11px] font-semibold text-[#6c5260]">
                  {item.hadithSource}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                {editing ? 'Edit Konten Mood' : 'Tambah Konten Mood'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#6c5260] hover:text-[#2b1722]"
                aria-label="Tutup modal"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#6c5260] mb-1">
                  Kondisi Hati (Mood)
                </label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value as KabarHatiMoodKey)}
                  className="input-field"
                >
                  {MOOD_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.emoji} {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6c5260] mb-1">
                  Kalimat Afirmasi
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={motivationText}
                  onChange={(e) => setMotivationText(e.target.value)}
                  placeholder="Tulis kalimat afirmasi penguat hati yang hangat..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6c5260] mb-1">
                  Teks Ayat Al-Qur&apos;an / Hadits
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={hadithText}
                  onChange={(e) => setHadithText(e.target.value)}
                  placeholder='"..."'
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6c5260] mb-1">
                  Sumber Ayat / Perawi Hadits
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={hadithSource}
                  onChange={(e) => setHadithSource(e.target.value)}
                  placeholder="Contoh: QS. Ar-Ra'd: 28 atau HR. Bukhari no. 6114"
                  className="input-field"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#2b1722]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#be416a]"
                />
                <span>Aktifkan konten ini untuk member</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline text-xs px-4 py-2"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="btn-primary text-xs px-5 py-2"
                >
                  {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
