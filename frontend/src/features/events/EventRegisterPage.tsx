import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  MapPin,
  Receipt,
  Ticket,
  Users,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { fetchEventBySlug, registerEventApi } from './eventsApi';

export function EventRegisterPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [selectedQuotaId, setSelectedQuotaId] = useState('');
  const [registerForSelf, setRegisterForSelf] = useState(true);
  const [participantName, setParticipantName] = useState(
    user?.profile?.fullName ?? '',
  );
  const [participantEmail, setParticipantEmail] = useState(user?.email ?? '');
  const [participantWhatsapp, setParticipantWhatsapp] = useState('');
  const [participantCity, setParticipantCity] = useState('');
  const [participantAge, setParticipantAge] = useState('');
  const [notes, setNotes] = useState('');
  const [createdTicketCode, setCreatedTicketCode] = useState<string | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: event, isLoading } = useQuery({
    queryKey: ['events', 'detail', slug, user?.id],
    queryFn: () => fetchEventBySlug(slug || ''),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    if (event && event.quotas.length > 0 && !selectedQuotaId) {
      const available =
        event.quotas.find((q) => q.remainingQuota > 0) ?? event.quotas[0];
      if (available) setSelectedQuotaId(available.id);
    }
  }, [event, selectedQuotaId]);

  useEffect(() => {
    if (registerForSelf && user) {
      setParticipantName((prev) => prev || user.profile?.fullName || '');
      setParticipantEmail((prev) => prev || user.email || '');
    } else if (!registerForSelf) {
      setParticipantName('');
      setParticipantEmail('');
    }
  }, [registerForSelf, user]);

  const registerMutation = useMutation({
    mutationFn: () =>
      registerEventApi(event!.id, {
        quotaId: selectedQuotaId,
        registerForSelf,
        participantName,
        participantEmail,
        participantWhatsapp,
        participantCity,
        participantAge: Number(participantAge),
        notes: notes.trim() || undefined,
      }),
    onSuccess: (res) => {
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      if (res.data.isFree) {
        setCreatedTicketCode(res.data.ticket.ticketCode);
      } else if (res.data.invoice) {
        navigate(`/invoices/${res.data.invoice.id}`);
      }
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="card text-sm text-[#6c5260]">Memuat halaman pendaftaran...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-sm text-[#6c5260]">Kegiatan tidak ditemukan.</p>
        <Link to="/events" className="btn-secondary mt-4 inline-flex">
          Kembali ke Daftar Kegiatan
        </Link>
      </div>
    );
  }

  const selectedQuota = event.quotas.find((q) => q.id === selectedQuotaId);
  const existingReg = event.userRegistration;
  const isExpired = new Date() > new Date(event.endDate);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        to={`/events/${event.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6c5260] hover:text-[#2b1722]"
      >
        <ArrowLeft size={16} />
        Kembali ke Detail Kegiatan
      </Link>

      {/* Event Summary Header */}
      <section className="card flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {event.bannerUrl && (
          <img
            src={event.bannerUrl}
            alt={event.title}
            className="h-24 w-full sm:w-36 rounded-xl object-cover border border-rose-100 shrink-0"
          />
        )}
        <div className="space-y-1">
          <span className="section-label !mb-0">
            {event.isOnline ? 'Kegiatan Online' : 'Kegiatan Offline'}
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#2b1722]">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-3 text-xs text-[#6c5260]">
            <span className="inline-flex items-center gap-1">
              <CalendarBlank size={14} className="text-rose-500" />
              {new Date(event.startDate).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} className="text-rose-500" />
              {event.location || (event.isOnline ? 'Online' : 'TBA')}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        {createdTicketCode || existingReg?.status === 'PAID' ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
            <CheckCircle
              size={40}
              weight="fill"
              className="mx-auto text-emerald-600"
            />
            <h2 className="font-display text-2xl font-semibold text-[#2b1722]">
              Sudah Terdaftar!
            </h2>
            <p className="text-sm text-[#4a3240]">
              Kamu sudah terdaftar pada kegiatan ini. Pendaftaran ganda tidak
              diperbolehkan.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-mono text-base font-bold text-emerald-800 border border-emerald-200">
              <Ticket size={18} />
              {createdTicketCode || existingReg?.ticketCode}
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Link to="/tickets" className="btn-primary text-xs">
                Lihat Tiket Saya
              </Link>
              <Link to={`/events/${event.slug}`} className="btn-secondary text-xs">
                Detail Kegiatan
              </Link>
            </div>
          </div>
        ) : existingReg && existingReg.status === 'PENDING' ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-center space-y-3">
            <Receipt size={38} weight="fill" className="mx-auto text-amber-700" />
            <h2 className="font-display text-xl font-semibold text-[#2b1722]">
              Pendaftaran Menunggu Pembayaran
            </h2>
            <p className="text-sm text-[#4a3240]">
              Kamu sudah memiliki pendaftaran aktif dengan kode tiket{' '}
              <strong>{existingReg.ticketCode}</strong>. Selesaikan pembayaran
              pada invoice yang telah dibuat.
            </p>
            {existingReg.invoice ? (
              <Link
                to={`/invoices/${existingReg.invoice.id}`}
                className="btn-primary inline-flex"
              >
                Buka Halaman Invoice
              </Link>
            ) : (
              <Link to="/tickets" className="btn-primary inline-flex">
                Lihat Tiket Saya
              </Link>
            )}
          </div>
        ) : isExpired ? (
          <div className="rounded-2xl bg-gray-50 border border-gray-200 p-6 text-center space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#2b1722]">
              Pendaftaran Ditutup
            </h2>
            <p className="text-sm text-[#6c5260]">
              Kegiatan ini sudah berakhir dan tidak lagi menerima pendaftaran
              peserta baru.
            </p>
            <Link to="/events" className="btn-secondary inline-flex">
              Lihat Kegiatan Lainnya
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErrorMsg(null);
              registerMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                Form Pendaftaran Kegiatan
              </h2>
              <p className="text-xs text-[#6c5260]">
                Pilih kategori kuota dan lengkapi data diri peserta.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2b1722]">
                Pilih Kategori Kuota & Harga
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {event.quotas.map((q) => {
                  const soldOut = q.remainingQuota <= 0;
                  const isSelected = selectedQuotaId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setSelectedQuotaId(q.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        soldOut
                          ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                          : isSelected
                            ? 'border-rose-400 bg-rose-50/70'
                            : 'border-rose-100 bg-white hover:bg-rose-50/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#2b1722]">
                          {q.meetingPointName}
                        </span>
                        <span className="text-xs font-semibold text-rose-700">
                          {q.priceIdr === 0
                            ? 'Gratis'
                            : `Rp ${q.priceIdr.toLocaleString('id-ID')}`}
                        </span>
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6c5260]">
                        <Users size={13} />
                        {soldOut
                          ? 'Kuota penuh'
                          : `Sisa: ${q.remainingQuota} / ${q.maxQuota}`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#2b1722]">
              <input
                type="checkbox"
                checked={registerForSelf}
                onChange={(e) => setRegisterForSelf(e.target.checked)}
                className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
              />
              Daftar untuk diri sendiri
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Nama Lengkap Peserta
                </label>
                <input
                  type="text"
                  required
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  className="input-field"
                  placeholder="Nama lengkap"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Email Peserta
                </label>
                <input
                  type="email"
                  required
                  value={participantEmail}
                  onChange={(e) => setParticipantEmail(e.target.value)}
                  className="input-field"
                  placeholder="email@contoh.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  No. WhatsApp
                </label>
                <input
                  type="text"
                  required
                  value={participantWhatsapp}
                  onChange={(e) => setParticipantWhatsapp(e.target.value)}
                  className="input-field"
                  placeholder="0812xxxx"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Kota Domisili
                </label>
                <input
                  type="text"
                  required
                  value={participantCity}
                  onChange={(e) => setParticipantCity(e.target.value)}
                  className="input-field"
                  placeholder="Bandung"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2b1722] mb-1">
                  Usia
                </label>
                <input
                  type="number"
                  required
                  min={10}
                  max={100}
                  value={participantAge}
                  onChange={(e) => setParticipantAge(e.target.value)}
                  className="input-field"
                  placeholder="25"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2b1722] mb-1">
                Catatan Khusus (Opsional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                placeholder="Alergi makanan, kebutuhan khusus, atau pertanyaan"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Link to={`/events/${event.slug}`} className="btn-secondary">
                Batal
              </Link>
              <button
                type="submit"
                disabled={
                  registerMutation.isPending ||
                  !selectedQuotaId ||
                  (selectedQuota?.remainingQuota ?? 0) <= 0
                }
                className="btn-primary"
              >
                {registerMutation.isPending
                  ? 'Memproses pendaftaran...'
                  : !selectedQuota || selectedQuota.priceIdr === 0
                    ? 'Daftar Kegiatan Gratis'
                    : `Buat Invoice (Rp ${selectedQuota.priceIdr.toLocaleString('id-ID')})`}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
