import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deleteAdminMoodQuoteApi,
  fetchAdminMoodQuotes,
  type KabarHatiMoodKey,
} from './adminApi';

export function AdminMoodsPage() {
  const queryClient = useQueryClient();
  const [moodFilter, setMoodFilter] = useState<KabarHatiMoodKey | ''>('');

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ['admin', 'mood-quotes', moodFilter],
    queryFn: () =>
      fetchAdminMoodQuotes(moodFilter ? (moodFilter as KabarHatiMoodKey) : undefined),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminMoodQuoteApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'mood-quotes'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Konten Mood & Motivasi
          </h1>
          <p className="text-xs text-gray-500">
            Kelola kutipan motivasi dan hadits penguat untuk fitur Kabar Hati.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={moodFilter}
            onChange={(e) =>
              setMoodFilter(e.target.value as KabarHatiMoodKey | '')
            }
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
          >
            <option value="">Semua Mood</option>
            <option value="HAPPY">HAPPY</option>
            <option value="SAD">SAD</option>
            <option value="ANXIOUS">ANXIOUS</option>
            <option value="ANGRY">ANGRY</option>
            <option value="TIRED">TIRED</option>
          </select>
          <Link
            to="/temanimin/moods/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            <Plus size={14} weight="bold" />
            Tambah Konten Mood
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Mood</th>
                <th className="px-4 py-3">Motivasi</th>
                <th className="px-4 py-3">Sumber Hadits</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Memuat konten mood...
                  </td>
                </tr>
              ) : quotes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Belum ada konten mood.
                  </td>
                </tr>
              ) : (
                quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                        {q.mood}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-sm">
                      <p className="font-medium text-gray-900 line-clamp-2">
                        {q.motivationText}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{q.hadithSource}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          q.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {q.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/temanimin/moods/${q.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <PencilSimple size={13} /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Hapus konten mood ini?')) {
                              deleteMutation.mutate(q.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
