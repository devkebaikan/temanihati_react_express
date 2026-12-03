import { ArrowLeft } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

  const { data: quotes = [] } = useQuery({
    queryKey: ['admin', 'mood-quotes'],
    queryFn: () => fetchAdminMoodQuotes(),
    enabled: isEdit,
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

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Teks Hadits / Dalil
          </label>
          <textarea
            rows={3}
            required
            value={hadithText}
            onChange={(e) => setHadithText(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Sumber Hadits
          </label>
          <input
            type="text"
            required
            value={hadithSource}
            onChange={(e) => setHadithSource(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="HR. Muslim"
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
