import {
  DownloadSimple,
  Image as ImageIcon,
  PencilSimple,
  Plus,
  Trash,
  Users,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { uploadImageApi } from '../../lib/api';
import {
  createAdminEventApi,
  createAdminQuotaApi,
  deleteAdminEventApi,
  deleteAdminQuotaApi,
  fetchAdminEventTickets,
  fetchAdminEvents,
  updateAdminEventApi,
  updateAdminTicketStatusApi,
  type AdminEventItem,
} from './adminApi';

export function AdminEventsPage() {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AdminEventItem | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [ticketsEvent, setTicketsEvent] = useState<AdminEventItem | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Add quota
  const [mepoName, setMepoName] = useState('');
  const [maxQuota, setMaxQuota] = useState(30);
  const [quotaPrice, setQuotaPrice] = useState(0);

  const queryClient = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: fetchAdminEvents,
  });

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin', 'events', ticketsEvent?.id, 'tickets'],
    queryFn: () => fetchAdminEventTickets(ticketsEvent!.id),
    enabled: Boolean(ticketsEvent),
  });

  const saveEventMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        bannerUrl: bannerUrl.trim() || null,
        isOnline,
        location: location.trim() || null,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isPublished,
      };
      if (editing) {
        return updateAdminEventApi(editing.id, payload);
      }
      return createAdminEventApi(payload);
    },
    onSuccess: () => {
      setShowModal(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id: string) => deleteAdminEventApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
  });

  const addQuotaMutation = useMutation({
    mutationFn: (eventId: string) =>
      createAdminQuotaApi(eventId, {
        meetingPointName: mepoName.trim(),
        maxQuota: Number(maxQuota) || 10,
        priceIdr: Number(quotaPrice) || 0,
      }),
    onSuccess: () => {
      setMepoName('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
  });

  const deleteQuotaMutation = useMutation({
    mutationFn: (quotaId: string) => deleteAdminQuotaApi(quotaId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
  });

  const ticketStatusMutation = useMutation({
    mutationFn: (payload: {
      ticketId: string;
      status: 'PENDING' | 'PAID' | 'CANCELLED';
    }) => updateAdminTicketStatusApi(payload.ticketId, payload.status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
    },
  });

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setBannerUrl('');
    setIsOnline(false);
    setLocation('');
    const today = new Date().toISOString().slice(0, 16);
    setStartDate(today);
    setEndDate(today);
    setIsPublished(true);
    setShowModal(true);
  };

  const openEdit = (ev: AdminEventItem) => {
    setEditing(ev);
    setTitle(ev.title);
    setDescription(ev.description);
    setBannerUrl(ev.bannerUrl ?? '');
    setIsOnline(ev.isOnline);
    setLocation(ev.location ?? '');
    setStartDate(ev.startDate.slice(0, 16));
    setEndDate(ev.endDate.slice(0, 16));
    setIsPublished(ev.isPublished);
    setShowModal(true);
  };

  const exportCsv = () => {
    if (!ticketsEvent || tickets.length === 0) return;
    const rows = [
      ['Kode Tiket', 'Nama Peserta', 'WhatsApp', 'Kategori', 'Status', 'Email Pembeli'],
      ...tickets.map((t) => [
        t.ticketCode,
        t.participantName,
        t.participantWhatsapp,
        t.quota.meetingPointName,
        t.status,
        t.buyer.email,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peserta-${ticketsEvent.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Manajemen Kegiatan</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Kegiatan, Kuota &amp; Peserta
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Kelola jadwal kegiatan, kategori kuota meeting point, konfirmasi
              tiket, dan unduh daftar hadir CSV.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Plus size={16} />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </section>

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat kegiatan...</div>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => {
            const isExpanded = expandedEventId === ev.id;
            return (
              <div key={ev.id} className="card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex gap-4 items-start">
                    {ev.bannerUrl && (
                      <img
                        src={ev.bannerUrl}
                        alt={ev.title}
                        className="w-24 h-16 rounded-xl object-cover border border-[#ebd9e0] shrink-0"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tag text-[11px]">
                          {ev.isPublished ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-xs text-[#6c5260]">
                          {ev.isOnline ? 'Online' : 'Offline'} ·{' '}
                          {ev.location || '-'}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-semibold text-[#2b1722]">
                        {ev.title}
                      </h2>
                      <p className="text-xs text-[#6c5260] mt-0.5">
                        {new Date(ev.startDate).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}{' '}
                        · {ev._count.tickets} tiket terdaftar
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTicketsEvent(ev)}
                      className="btn-primary text-xs px-3.5 py-1.5"
                    >
                      <Users size={14} />
                      <span>Peserta ({ev._count.tickets})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEventId(isExpanded ? null : ev.id)
                      }
                      className="btn-outline text-xs px-3.5 py-1.5"
                    >
                      {isExpanded ? 'Tutup Kuota' : 'Atur Kuota'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(ev)}
                      className="rounded-full p-2 text-[#be416a] hover:bg-[#f6ede9]"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEventMutation.mutate(ev.id)}
                      className="rounded-full p-2 text-[#982d50] hover:bg-[#f6ede9]"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-[#ebd9e0]/60 space-y-3">
                    {ev.quotas.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] px-4 py-2.5 text-sm"
                      >
                        <div>
                          <span className="font-semibold text-[#2b1722]">
                            {q.meetingPointName}
                          </span>
                          <span className="ml-2 text-xs text-[#6c5260]">
                            ({q._count.tickets}/{q.maxQuota} terisi ·{' '}
                            {q.priceIdr === 0
                              ? 'Gratis'
                              : `Rp ${q.priceIdr.toLocaleString('id-ID')}`}
                            )
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteQuotaMutation.mutate(q.id)}
                          className="text-xs text-[#982d50] hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        addQuotaMutation.mutate(ev.id);
                      }}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-4 items-center"
                    >
                      <input
                        type="text"
                        required
                        value={mepoName}
                        onChange={(e) => setMepoName(e.target.value)}
                        placeholder="Nama Meeting Point..."
                        className="input-field sm:col-span-2"
                      />
                      <input
                        type="number"
                        min={1}
                        value={maxQuota}
                        onChange={(e) => setMaxQuota(Number(e.target.value))}
                        placeholder="Kuota"
                        className="input-field"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={0}
                          value={quotaPrice}
                          onChange={(e) =>
                            setQuotaPrice(Number(e.target.value))
                          }
                          placeholder="Harga Rp"
                          className="input-field flex-1"
                        />
                        <button type="submit" className="btn-primary text-xs px-3">
                          +
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Event Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                {editing ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveEventMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">
                  Judul Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Deskripsi *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Banner Kegiatan
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-outline text-xs px-4 py-2 cursor-pointer">
                    <ImageIcon size={15} />
                    <span>{uploading ? 'Mengunggah...' : 'Upload Gambar'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploading(true);
                        try {
                          setBannerUrl(await uploadImageApi(f));
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="/image/... atau https://..."
                    className="input-field flex-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Mulai *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Selesai *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Lokasi / Link Zoom
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isOnline}
                    onChange={(e) => setIsOnline(e.target.checked)}
                    className="accent-[#be416a]"
                  />
                  <span>Event Online</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="accent-[#be416a]"
                  />
                  <span>Publikasikan</span>
                </label>
              </div>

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
                  disabled={saveEventMutation.isPending}
                  className="btn-primary text-xs px-5 py-2"
                >
                  Simpan Kegiatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tickets Modal */}
      {ticketsEvent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                  Peserta: {ticketsEvent.title}
                </h2>
                <p className="text-xs text-[#6c5260]">
                  Total {tickets.length} tiket terdaftar
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportCsv}
                  className="btn-outline text-xs px-3.5 py-1.5"
                >
                  <DownloadSimple size={15} />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTicketsEvent(null)}
                  className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {tickets.length === 0 ? (
              <p className="text-sm text-[#6c5260] py-6 text-center">
                Belum ada peserta terdaftar.
              </p>
            ) : (
              <div className="space-y-2.5">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-3.5 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#2b1722]">
                        {t.participantName}{' '}
                        <span className="font-mono text-xs text-[#be416a] ml-1">
                          {t.ticketCode}
                        </span>
                      </p>
                      <p className="text-xs text-[#6c5260]">
                        {t.quota.meetingPointName} · WA: {t.participantWhatsapp}{' '}
                        · Pembeli: {t.buyer.email}
                      </p>
                    </div>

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
                      className="rounded-full border border-[#ebd9e0] bg-white px-3 py-1 text-xs font-semibold text-[#2b1722]"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
