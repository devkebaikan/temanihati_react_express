import { PencilSimple, Plus, Trash, Users } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteAdminEventApi, fetchAdminEvents } from './adminApi';

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: fetchAdminEvents,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminEventApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const filtered = events.filter((ev) =>
    ev.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Manajemen Kegiatan / Event
          </h1>
          <p className="text-xs text-gray-500">
            Kelola event online/offline, kuota peserta, dan daftar tiket.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul event..."
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
          />
          <Link
            to="/temanimin/events/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            <Plus size={14} weight="bold" />
            Buat Kegiatan
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Kegiatan</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Mode & Lokasi</th>
                <th className="px-4 py-3">Kuota</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Memuat daftar kegiatan...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Belum ada kegiatan.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => {
                  const maxQuota = ev.quotas.reduce(
                    (s, q) => s + q.maxQuota,
                    0,
                  );
                  const booked = ev.quotas.reduce(
                    (s, q) => s + q._count.tickets,
                    0,
                  );
                  return (
                    <tr key={ev.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-900">
                          {ev.title}
                        </p>
                        <p className="text-[11px] text-gray-400">/{ev.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {new Date(ev.startDate).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        <span className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 mr-1.5">
                          {ev.isOnline ? 'Online' : 'Offline'}
                        </span>
                        {ev.location || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {booked} / {maxQuota}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            ev.isPublished
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {ev.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/temanimin/events/${ev.id}/participants`}
                            className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                          >
                            <Users size={13} /> Peserta
                          </Link>
                          <Link
                            to={`/temanimin/events/${ev.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                          >
                            <PencilSimple size={13} /> Kelola
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(`Hapus kegiatan "${ev.title}"?`)
                              ) {
                                deleteMutation.mutate(ev.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                          >
                            <Trash size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
