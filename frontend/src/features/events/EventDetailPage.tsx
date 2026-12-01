import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  MapPin,
  Ticket,
  Users,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { fetchEventBySlug, registerEventApi } from './eventsApi';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [selectedQuotaId, setSelectedQuotaId] = useState('');
  const [registerForSelf, setRegisterForSelf] = useState(true);
  const [participantName, setParticipantName] = useState(
    user?.profile?.fullName ?? '',
  );
  const [participantWhatsapp, setParticipantWhatsapp] = useState('');
  const [createdTicketCode, setCreatedTicketCode] = useState<string | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: event, isLoading } = useQuery({
    queryKey: ['events', 'detail', slug],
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
    if (registerForSelf && user?.profile?.fullName) {
      setParticipantName(user.profile.fullName);
    } else if (!registerForSelf) {
      setParticipantName('');
    }
  }, [registerForSelf, user]);

  const registerMutation = useMutation({
    mutationFn: () =>
      registerEventApi(event!.id, {
        quotaId: selectedQuotaId,
        registerForSelf,
        participantName: participantName.trim(),
        participantWhatsapp: participantWhatsapp.trim(),
      }),
    onSuccess: (res) => {
      setCreatedTicketCode(res.data.ticket.ticketCode);
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (isLoading || !event) {
    return (
      <div className="container-xl py-12">
        <div className="h-64 animate-pulse rounded-2xl border border-[#ebd9e0] bg-white" />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/events/${event.slug}`)}`);
      return;
    }
    setErrorMsg(null);
    registerMutation.mutate();
  };

  return (
    <div className="container-xl py-8 sm:py-12 space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#be416a] hover:underline"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Daftar Kegiatan</span>
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Event Info & Quotas */}
        <div className="lg:col-span-7 space-y-6">
          <section className="card bg-petal-soft overflow-hidden !p-0">
            {event.bannerUrl && (
              <div className="aspect-video w-full overflow-hidden bg-[#f6ede9]">
                <img
                  src={event.bannerUrl}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="p-6 sm:p-7">
              <span className="tag text-xs mb-3">
                {event.isOnline ? 'Event Online' : 'Event Offline'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
                {event.title}
              </h1>

              <div className="mt-4 space-y-2 text-sm text-[#6c5260]">
                <p className="flex items-center gap-2">
                  <CalendarBlank size={16} className="text-[#be416a]" />
                  <span>
                    {new Date(event.startDate).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </p>
                {event.location && (
                  <p className="flex items-center gap-2">
                    <MapPin size={16} className="text-[#be416a]" />
                    <span>{event.location}</span>
                  </p>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#2b1722] whitespace-pre-line">
                {event.description}
              </p>
            </div>
          </section>

          <section className="card">
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} className="text-[#be416a]" />
              <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                Kuota &amp; Meeting Point
              </h2>
            </div>

            <div className="space-y-3">
              {event.quotas.map((q) => {
                const pct =
                  q.maxQuota > 0
                    ? Math.round((q.bookedCount / q.maxQuota) * 100)
                    : 0;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#2b1722]">
                        {q.meetingPointName}
                      </p>
                      <span className="text-sm font-semibold text-[#be416a]">
                        {q.priceIdr === 0
                          ? 'Gratis'
                          : `Rp ${q.priceIdr.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-[#6c5260]">
                      <span>
                        Terisi {q.bookedCount}/{q.maxQuota}
                      </span>
                      <span>Tersisa {q.remainingQuota} kuota</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#ebd9e0]">
                      <div
                        className="h-full rounded-full bg-[#be416a]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Registration Form */}
        <div className="lg:col-span-5">
          <div className="card sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <Ticket size={20} className="text-[#be416a]" />
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                Pendaftaran Kegiatan
              </h2>
            </div>

            {createdTicketCode ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                  <CheckCircle size={20} weight="fill" />
                  <span>Pendaftaran Berhasil!</span>
                </div>
                <p className="text-xs text-emerald-900">
                  Kode Tiket:{' '}
                  <strong className="font-mono text-sm">
                    {createdTicketCode}
                  </strong>
                </p>
                <div className="flex gap-2 pt-1">
                  <Link to="/tickets" className="btn-primary text-xs px-4 py-2">
                    Lihat Tiket Saya
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCreatedTicketCode(null)}
                    className="btn-outline text-xs px-4 py-2"
                  >
                    Daftar Lagi
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="rounded-2xl border border-[#ebd9e0] bg-[#fdf4f7] px-4 py-2.5 text-xs text-[#982d50]">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Pilih Kategori / Meeting Point
                  </label>
                  <select
                    value={selectedQuotaId}
                    onChange={(e) => setSelectedQuotaId(e.target.value)}
                    className="input-field"
                  >
                    {event.quotas.map((q) => (
                      <option
                        key={q.id}
                        value={q.id}
                        disabled={q.remainingQuota === 0}
                      >
                        {q.meetingPointName} —{' '}
                        {q.priceIdr === 0
                          ? 'Gratis'
                          : `Rp ${q.priceIdr.toLocaleString('id-ID')}`}{' '}
                        (Sisa {q.remainingQuota})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisterForSelf(true)}
                    className={`rounded-2xl border py-2 text-xs font-semibold ${
                      registerForSelf
                        ? 'border-[#be416a] bg-[#f6ede9] text-[#982d50]'
                        : 'border-[#ebd9e0] text-[#6c5260]'
                    }`}
                  >
                    Daftar Sendiri
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterForSelf(false)}
                    className={`rounded-2xl border py-2 text-xs font-semibold ${
                      !registerForSelf
                        ? 'border-[#be416a] bg-[#f6ede9] text-[#982d50]'
                        : 'border-[#ebd9e0] text-[#6c5260]'
                    }`}
                  >
                    Daftarkan Orang Lain
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nama Peserta *
                  </label>
                  <input
                    type="text"
                    required
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Nama lengkap peserta"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={participantWhatsapp}
                    onChange={(e) => setParticipantWhatsapp(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="input-field"
                  />
                </div>

                <button
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="btn-primary w-full py-3"
                >
                  {registerMutation.isPending
                    ? 'Memproses...'
                    : user
                      ? 'Daftar Sekarang'
                      : 'Masuk untuk Mendaftar'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
