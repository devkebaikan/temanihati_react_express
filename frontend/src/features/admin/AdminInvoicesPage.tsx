import {
  CheckCircle,
  Eye,
  MagnifyingGlass,
  XCircle,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  fetchAdminInvoices,
  verifyAdminInvoiceApi,
  type AdminInvoiceItem,
} from './adminApi';

const statusBadge: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  WAITING_VERIFICATION: 'bg-sky-50 text-sky-800 border-sky-200',
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  CANCELLED: 'bg-gray-100 text-gray-600 border-gray-200',
};

export function AdminInvoicesPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['admin', 'invoices', statusFilter, search],
    queryFn: () => fetchAdminInvoices({ status: statusFilter, q: search }),
  });

  const verifyMutation = useMutation({
    mutationFn: ({
      id,
      status,
      adminNote,
    }: {
      id: string;
      status: 'PAID' | 'REJECTED' | 'CANCELLED';
      adminNote?: string;
    }) => verifyAdminInvoiceApi(id, { status, adminNote }),
    onSuccess: () => {
      setFeedback('Status invoice berhasil diperbarui.');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'invoices'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  function handleReject(inv: AdminInvoiceItem) {
    const note = window.prompt(
      `Masukkan alasan penolakan untuk ${inv.invoiceCode}:`,
      'Bukti transfer tidak terbaca / nominal belum sesuai',
    );
    if (note === null) return;
    verifyMutation.mutate({ id: inv.id, status: 'REJECTED', adminNote: note });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Invoice & Verifikasi Pembayaran
          </h1>
          <p className="text-xs text-gray-500">
            Verifikasi bukti transfer pendaftaran kelas dan kegiatan sebelum
            integrasi Midtrans aktif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <MagnifyingGlass
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode / peserta..."
              className="rounded-lg border border-gray-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-rose-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            <option value="WAITING_VERIFICATION">Menunggu Verifikasi</option>
            <option value="PENDING">Belum Upload Bukti</option>
            <option value="PAID">Lunas</option>
            <option value="REJECTED">Ditolak</option>
            <option value="CANCELLED">Dibatalkan</option>
          </select>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Kode Invoice</th>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Bukti TF</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Memuat data invoice...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Tidak ada invoice ditemukan.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-semibold text-gray-900">
                      {inv.invoiceCode}
                      <p className="font-sans text-[11px] font-normal text-gray-400">
                        {new Date(inv.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 mr-1.5">
                        {inv.targetType}
                      </span>
                      <span className="font-medium text-gray-900">
                        {inv.itemTitle}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">
                        {inv.participantName}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {inv.participantWhatsapp} · {inv.participantEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      Rp {inv.amountIdr.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      {inv.paymentProofUrl ? (
                        <a
                          href={inv.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <Eye size={13} /> Lihat Bukti
                        </a>
                      ) : (
                        <span className="text-gray-400">Belum ada</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          statusBadge[inv.status] ?? 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={verifyMutation.isPending}
                            onClick={() =>
                              verifyMutation.mutate({
                                id: inv.id,
                                status: 'PAID',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle size={13} /> Lunas
                          </button>
                          <button
                            type="button"
                            disabled={verifyMutation.isPending}
                            onClick={() => handleReject(inv)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle size={13} /> Tolak
                          </button>
                        </div>
                      )}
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
