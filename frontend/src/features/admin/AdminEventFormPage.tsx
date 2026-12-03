import { ArrowLeft, Plus, Trash, UploadSimple } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { uploadImageApi } from '../../lib/api';
import { validateStrictImageFile } from '../../lib/mediaUrl';
import {
  createAdminEventApi,
  createAdminQuotaApi,
  deleteAdminQuotaApi,
  fetchAdminEventById,
  fetchAdminEventTickets,
  updateAdminEventApi,
  updateAdminTicketStatusApi,
} from './adminApi';

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export function AdminEventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quota form state
  const [meetingPointName, setMeetingPointName] = useState('');
  const [maxQuota, setMaxQuota] = useState('50');
  const [priceIdr, setPriceIdr] = useState('0');
  const [quotaError, setQuotaError] = useState<string | null>(null);

  const { data: event, isLoading } = useQuery({
    queryKey: ['admin', 'event', id],
    queryFn: () => fetchAdminEventById(id!),
    enabled: isEdit,
  });

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin', 'event', id, 'tickets'],
    queryFn: () => fetchAdminEventTickets(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description);
      setBannerUrl(event.bannerUrl ?? '');
      setIsOnline(event.isOnline);
      setLocation(event.location ?? '');
      setStartDate(toLocalDateTimeInput(event.startDate));
      setEndDate(toLocalDateTimeInput(event.endDate));
      setIsPublished(event.isPublished);
    }
  }, [event]);

  const saveEventMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        bannerUrl: bannerUrl.trim() || null,
        isOnline,
        location: location.trim() || null,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isPublished,
      };
      if (isEdit) {
        return updateAdminEventApi(id!, payload);
      }
      return createAdminEventApi(payload);
    },
    onSuccess: (res) => {
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      if (!isEdit && res && typeof res === 'object' && 'data' in res) {
        const createdId = (res as { data: { event: { id: string } } }).data
          .event.id;
        navigate(`/temanimin/events/${createdId}/edit`, { replace: true });
      } else {
        setFeedback('Informasi kegiatan berhasil disimpan.');
        void queryClient.invalidateQueries({ queryKey: ['admin', 'event', id] });
      }
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const addQuotaMutation = useMutation({
    mutationFn: () =>
      createAdminQuotaApi(id!, {
        meetingPointName,
        maxQuota: Number(maxQuota) || 1,
        priceIdr: Number(priceIdr) || 0,
      }),
    onSuccess: () => {
      setMeetingPointName('');
      setMaxQuota('50');
      setPriceIdr('0');
      setQuotaError(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'event', id] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
    onError: (err: Error) => setQuotaError(err.message),
  });

  const deleteQuotaMutation = useMutation({
    mutationFn: deleteAdminQuotaApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'event', id] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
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

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateStrictImageFile(file);
    if (err) {
      setErrorMsg(err);
      e.target.value = '';
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadImageApi(file);
      setBannerUrl(url);
    } catch (uploadErr) {
      setErrorMsg(
        uploadErr instanceof Error ? uploadErr.message : 'Gagal upload banner',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (isEdit && isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
        Memuat data kegiatan...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/temanimin/events"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={15} /> Kembali ke Tabel Kegiatan
      </Link>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveEventMutation.mutate();
        }}
        className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
      >
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? 'Edit Kegiatan & Kelola Kuota' : 'Buat Kegiatan Baru'}
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Judul Kegiatan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Deskripsi Kegiatan
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Waktu Mulai
            </label>
            <input
              type="datetime-local"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Waktu Selesai
            </label>
            <input
              type="datetime-local"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Mode Pelaksanaan
            </label>
            <select
              value={isOnline ? 'online' : 'offline'}
              onChange={(e) => setIsOnline(e.target.value === 'online')}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="offline">Offline (Tatap Muka)</option>
              <option value="online">Online (Zoom / Google Meet)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Lokasi / Platform Link
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder={
                isOnline ? 'Zoom Meeting / YouTube Live' : 'Alamat lengkap lokasi'
              }
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Banner Event (Strict JPG/PNG/WEBP, maks. 2 MB)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
                <UploadSimple size={14} />
                {uploading ? 'Mengunggah...' : 'Unggah Banner'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={handleBannerUpload}
                  disabled={uploading}
                />
              </label>
              {bannerUrl && (
                <img
                  src={bannerUrl}
                  alt="Preview Banner"
                  className="h-12 w-24 rounded object-cover border border-gray-200"
                />
              )}
            </div>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded border-gray-300 text-rose-600"
          />
          Publikasikan kegiatan
        </label>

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

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveEventMutation.isPending}
            className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            {saveEventMutation.isPending
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan Kegiatan'
                : 'Buat Kegiatan & Atur Kuota'}
          </button>
        </div>
      </form>

      {isEdit && event && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quotas Table */}
          <div className="lg:col-span-7 rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="border-b border-gray-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-gray-900">
                Kategori Kuota ({event.quotas.length})
              </h2>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2.5">Kategori / Titik Kumpul</th>
                  <th className="px-4 py-2.5">Terisi / Kuota</th>
                  <th className="px-4 py-2.5">Harga</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {event.quotas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      Belum ada kuota. Tambahkan kuota di samping agar peserta
                      bisa mendaftar.
                    </td>
                  </tr>
                ) : (
                  event.quotas.map((q) => (
                    <tr key={q.id}>
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        {q.meetingPointName}
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">
                        {q._count.tickets} / {q.maxQuota}
                      </td>
                      <td className="px-4 py-2.5 text-gray-900 font-semibold">
                        {q.priceIdr === 0
                          ? 'Gratis'
                          : `Rp ${q.priceIdr.toLocaleString('id-ID')}`}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Hapus kuota "${q.meetingPointName}"?`,
                              )
                            ) {
                              deleteQuotaMutation.mutate(q.id);
                            }
                          }}
                          className="rounded border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Add Quota Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addQuotaMutation.mutate();
            }}
            className="lg:col-span-5 rounded-xl border border-gray-200 bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold text-gray-900">
              Tambah Kuota / Kategori Tiket
            </h3>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nama Kategori / Titik Kumpul
              </label>
              <input
                type="text"
                required
                value={meetingPointName}
                onChange={(e) => setMeetingPointName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
                placeholder="Reguler / Online Zoom / VIP"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Maksimal Kuota
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={maxQuota}
                  onChange={(e) => setMaxQuota(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Harga (0 = Gratis)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={priceIdr}
                  onChange={(e) => setPriceIdr(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            {quotaError && (
              <p className="rounded bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
                {quotaError}
              </p>
            )}
            <button
              type="submit"
              disabled={addQuotaMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
            >
              <Plus size={14} weight="bold" />
              Tambah Kuota
            </button>
          </form>
        </div>
      )}

      {/* Event Tickets Table */}
      {isEdit && (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="border-b border-gray-200 px-5 py-3.5">
            <h2 className="text-base font-semibold text-gray-900">
              Daftar Peserta & Tiket ({tickets.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2.5">Kode Tiket</th>
                  <th className="px-4 py-2.5">Peserta</th>
                  <th className="px-4 py-2.5">Kategori</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Ubah Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      Belum ada peserta terdaftar.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-mono font-semibold text-gray-900">
                        {t.ticketCode}
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-gray-900">
                          {t.participantName}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {t.participantWhatsapp} · {t.buyer.email}
                        </p>
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">
                        {t.quota.meetingPointName}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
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
      )}
    </div>
  );
}
