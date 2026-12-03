import {
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  Receipt,
  UploadSimple,
  WarningCircle,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { uploadImageApi } from '../../lib/api';
import { validateStrictImageFile } from '../../lib/mediaUrl';
import {
  fetchMyInvoiceById,
  uploadInvoiceProofApi,
  type InvoiceStatus,
} from './invoicesApi';

const statusMeta: Record<
  InvoiceStatus,
  { label: string; badgeClass: string; desc: string }
> = {
  PENDING: {
    label: 'Menunggu Pembayaran',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    desc: 'Silakan lakukan transfer sesuai nominal lalu unggah bukti pembayaran.',
  },
  WAITING_VERIFICATION: {
    label: 'Menunggu Verifikasi Admin',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    desc: 'Bukti transfer sudah diterima. Admin akan memverifikasi dalam 1×24 jam.',
  },
  PAID: {
    label: 'Lunas & Terdaftar',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    desc: 'Pembayaran telah dikonfirmasi. Akses kelas atau tiketmu sudah aktif.',
  },
  REJECTED: {
    label: 'Bukti Ditolak',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    desc: 'Bukti transfer perlu diperbaiki. Silakan unggah ulang bukti yang jelas.',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    badgeClass: 'bg-gray-100 text-gray-600 border-gray-200',
    desc: 'Invoice ini telah dibatalkan.',
  },
};

export function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => fetchMyInvoiceById(id!),
    enabled: Boolean(id),
  });

  const proofMutation = useMutation({
    mutationFn: (proofUrl: string) => uploadInvoiceProofApi(id!, proofUrl),
    onSuccess: () => {
      setSuccessMsg(
        'Bukti transfer berhasil diunggah dan sedang menunggu verifikasi admin.',
      );
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['invoice', id] });
      void queryClient.invalidateQueries({ queryKey: ['invoices', 'mine'] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateStrictImageFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      e.target.value = '';
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setUploading(true);
    try {
      const url = await uploadImageApi(file);
      await proofMutation.mutateAsync(url);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal mengunggah bukti transfer',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="card text-sm text-[#6c5260]">Memuat invoice...</div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="card space-y-3 text-center">
          <p className="text-sm text-rose-700">Invoice tidak ditemukan.</p>
          <Link to="/dashboard" className="btn-secondary inline-flex">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { invoice, paymentInfo } = data;
  const meta = statusMeta[invoice.status];
  const backLink =
    invoice.targetType === 'COURSE' && invoice.course
      ? `/courses/${invoice.course.slug}`
      : invoice.event
        ? `/events/${invoice.event.slug}`
        : '/dashboard';

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to={backLink}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6c5260] hover:text-[#2b1722]"
        >
          <ArrowLeft size={16} />
          Kembali ke {invoice.targetType === 'COURSE' ? 'Kelas' : 'Kegiatan'}
        </Link>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
        >
          {invoice.status === 'PAID' ? (
            <CheckCircle size={14} weight="fill" />
          ) : (
            <Clock size={14} />
          )}
          {meta.label}
        </span>
      </div>

      <section className="card space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rose-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-600">
              <Receipt size={14} /> Invoice Pembayaran
            </span>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#2b1722]">
              {invoice.invoiceCode}
            </h1>
            <p className="mt-0.5 text-xs text-[#6c5260]">
              Dibuat pada{' '}
              {new Date(invoice.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-xs text-[#6c5260]">Total Tagihan</span>
            <p className="text-2xl font-bold text-[#2b1722]">
              Rp {invoice.amountIdr.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <p className="rounded-xl bg-[#fbf6f8] px-4 py-3 text-sm text-[#4a3240]">
          {meta.desc}
        </p>

        {invoice.adminNote && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <WarningCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Catatan Admin:</p>
              <p>{invoice.adminNote}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-xl border border-rose-100 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6c5260]">
              Detail Program
            </p>
            <p className="font-semibold text-[#2b1722]">{invoice.itemTitle}</p>
            <p className="text-xs text-[#6c5260]">
              Tipe:{' '}
              {invoice.targetType === 'COURSE'
                ? 'Kelas Online'
                : 'Event / Kegiatan'}
            </p>
            {invoice.ticket && (
              <p className="text-xs font-mono text-rose-700">
                Kode Tiket: {invoice.ticket.ticketCode}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-rose-100 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6c5260]">
              Data Pendaftar
            </p>
            <p className="font-semibold text-[#2b1722]">
              {invoice.participantName}
            </p>
            <p className="text-xs text-[#6c5260]">{invoice.participantEmail}</p>
            <p className="text-xs text-[#6c5260]">
              WA: {invoice.participantWhatsapp}
            </p>
          </div>
        </div>

        {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <CreditCard size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-[#2b1722]">
                  Instruksi Transfer Manual
                </h2>
                <p className="mt-0.5 text-xs text-[#6c5260]">
                  {paymentInfo.instruction}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl bg-white p-4 border border-rose-100 text-sm">
              <div>
                <p className="text-xs text-[#6c5260]">Bank</p>
                <p className="font-semibold text-[#2b1722]">
                  {paymentInfo.bankName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6c5260]">No. Rekening</p>
                <p className="font-mono font-semibold text-[#2b1722]">
                  {paymentInfo.accountNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6c5260]">Atas Nama</p>
                <p className="font-semibold text-[#2b1722]">
                  {paymentInfo.accountHolder}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#2b1722]">
                Unggah Bukti Transfer (JPG / PNG / WEBP, maks. 2 MB)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-rose-300 bg-white px-4 py-4 text-sm font-medium text-rose-700 transition hover:bg-rose-50">
                <UploadSimple size={18} />
                {uploading || proofMutation.isPending
                  ? 'Mengunggah bukti...'
                  : invoice.paymentProofUrl
                    ? 'Ganti Bukti Transfer'
                    : 'Pilih Gambar Bukti Transfer'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading || proofMutation.isPending}
                />
              </label>
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {successMsg}
          </p>
        )}

        {invoice.paymentProofUrl && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6c5260]">
              Bukti Transfer Terunggah
            </p>
            <img
              src={invoice.paymentProofUrl}
              alt="Bukti Transfer"
              className="max-h-80 rounded-xl border border-rose-100 object-contain bg-white"
            />
          </div>
        )}

        {invoice.status === 'PAID' && (
          <div className="flex justify-end">
            <Link to={backLink} className="btn-primary">
              {invoice.targetType === 'COURSE'
                ? 'Mulai Belajar Sekarang'
                : 'Lihat Tiket & Detail Event'}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
