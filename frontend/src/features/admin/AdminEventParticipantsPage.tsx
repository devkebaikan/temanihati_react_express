import { ArrowLeft, PencilSimple } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchAdminEventById,
  fetchAdminEventTickets,
  updateAdminTicketStatusApi,
} from './adminApi';

export function AdminEventParticipantsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data: event } = useQuery({
    queryKey: ['admin', 'event', id],
    queryFn: () => fetchAdminEventById(id!),
    enabled: Boolean(id),
  });

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['admin', 'event', id, 'tickets'],
    queryFn: () => fetchAdminEventTickets(id!),
    enabled: Boolean(id),
  });

  const ticketStatusMutation = useMutation({
    mutationFn: ({
      ticketId,
      status,
    }: {
      ticketId: string;
      status: 'PENDING' | 'PAID' | 'CANCELLED';
    }) => updateAdminTicketStatusApi(ticketId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'event', id, 'tickets'],
      });
    },
  });

  const q = search.trim().toLowerCase();
  const filtered = tickets.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (!q) return true;
    return (
      t.ticketCode.toLowerCase().includes(q) ||
      t.participantName.toLowerCase().includes(q) ||
      t.participantWhatsapp.toLowerCase().includes(q) ||
      t.buyer.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/temanimin/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={15} /> Kembali ke Manajemen Kegiatan
        </Link>

        {id && (
          <Link
            to={`/temanimin/events/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <PencilSimple size={14} /> Edit Kegiatan
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Peserta Kegiatan{event ? `: ${event.title}` : ''}
          </h1>
          <p className="text-xs text-gray-500">
            Total {tickets.length} tiket peserta terdaftar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode tiket, nama, WA..."
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
          >
            <option value="">Semua Status</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Kode Tiket</th>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Memuat daftar peserta...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {tickets.length === 0
                      ? 'Belum ada peserta terdaftar.'
                      : 'Tidak ada peserta yang cocok dengan filter.'}
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-semibold text-gray-900">
                      {t.ticketCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">
                        {t.participantName}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {t.participantWhatsapp} · {t.buyer.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {t.quota.meetingPointName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          t.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700'
                            : t.status === 'CANCELLED'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={t.status}
                        onChange={(e) =>
                          ticketStatusMutation.mutate({
                            ticketId: t.id,
                            status: e.target.value as
                              | 'PENDING'
                              | 'PAID'
                              | 'CANCELLED',
                          })
                        }
                        className="rounded border border-gray-300 px-2 py-1 text-[11px]"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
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
