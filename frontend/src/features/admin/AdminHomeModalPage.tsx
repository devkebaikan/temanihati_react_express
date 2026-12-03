import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  fetchAdminEvents,
  fetchAdminHomeModal,
  updateAdminHomeModalApi,
} from './adminApi';

export function AdminHomeModalPage() {
  const queryClient = useQueryClient();
  const [isActive, setIsActive] = useState(false);
  const [eventId, setEventId] = useState('');
  const [customBadge, setCustomBadge] = useState('Sedang Berlangsung');
  const [customCtaText, setCustomCtaText] = useState('Lihat Detail & Daftar');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: modal, isLoading } = useQuery({
    queryKey: ['admin', 'home-modal'],
    queryFn: fetchAdminHomeModal,
  });

  const { data: events = [] } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: fetchAdminEvents,
  });

  useEffect(() => {
    if (modal) {
      setIsActive(modal.isActive);
      setEventId(modal.eventId ?? '');
      setCustomBadge(modal.customBadge || 'Sedang Berlangsung');
      setCustomCtaText(modal.customCtaText || 'Lihat Detail & Daftar');
    }
  }, [modal]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateAdminHomeModalApi({
        isActive,
        eventId: eventId || null,
        customBadge: customBadge.trim() || 'Sedang Berlangsung',
        customCtaText: customCtaText.trim() || 'Lihat Detail & Daftar',
      }),
    onSuccess: () => {
      setFeedback('Pengaturan modal halaman utama berhasil disimpan.');
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'home-modal'] });
      void queryClient.invalidateQueries({ queryKey: ['public', 'home-modal'] });
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
      setFeedback(null);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveMutation.mutate();
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">
          Modal Event Halaman Utama
        </h1>
        <p className="text-xs text-gray-500">
          Pilih event yang sedang berlangsung untuk ditampilkan sebagai popup
          modal saat pengunjung membuka halaman utama.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
          Memuat pengaturan...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
        >
          <label className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Aktifkan Modal Event di Beranda
              </p>
              <p className="text-xs text-gray-500">
                Jika nonaktif, modal tidak akan muncul kepada pengunjung.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Pilih Event Terhubung
            </label>
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            >
              <option value="">-- Pilih Event --</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.isPublished ? 'Published' : 'Draft'})
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-gray-500">
              Pastikan event berstatus Published agar modal tampil di halaman
              utama.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Label Badge Modal
              </label>
              <input
                type="text"
                value={customBadge}
                onChange={(e) => setCustomBadge(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                placeholder="Sedang Berlangsung"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Teks Tombol CTA
              </label>
              <input
                type="text"
                value={customCtaText}
                onChange={(e) => setCustomCtaText(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                placeholder="Lihat Detail & Daftar"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {errorMsg}
            </p>
          )}
          {feedback && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {feedback}
            </p>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
            >
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
