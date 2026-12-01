import {
  CalendarBlank,
  CheckCircle,
  Clock,
  Ticket,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  claimTicketApi,
  confirmTicketPaymentApi,
  fetchMyTickets,
} from './eventsApi';

export function TicketsPage() {
  const [claimCode, setClaimCode] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['events', 'tickets', 'mine'],
    queryFn: fetchMyTickets,
  });

  const claimMutation = useMutation({
    mutationFn: () => claimTicketApi(claimCode.trim()),
    onSuccess: () => {
      setClaimCode('');
      setFeedback('Tiket berhasil diklaim ke akunmu!');
      void queryClient.invalidateQueries({ queryKey: ['events', 'tickets'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  const payMutation = useMutation({
    mutationFn: (ticketId: string) => confirmTicketPaymentApi(ticketId),
    onSuccess: () => {
      setFeedback('Pembayaran QRIS (Simulasi) berhasil dikonfirmasi!');
      void queryClient.invalidateQueries({ queryKey: ['events', 'tickets'] });
    },
  });

  if (isLoading || !data) {
    return (
      <div className="card text-sm text-[#6c5260]">Memuat tiket event...</div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Manajemen Tiket</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Tiket Event Saya
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Kelola tiket milikmu, klaim tiket dari teman, atau bagikan kode
              tiket untuk peserta lain.
            </p>
          </div>
          <Link to="/events" className="btn-outline text-xs px-4 py-2">
            Jelajahi Kegiatan
          </Link>
        </div>

        {/* Claim Ticket Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (claimCode.trim().length >= 4) claimMutation.mutate();
          }}
          className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-[#ebd9e0]/60"
        >
          <input
            type="text"
            value={claimCode}
            onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
            placeholder="Masukkan kode tiket untuk diklaim (misal: TH-EVT-...)"
            className="input-pill flex-1 min-w-[220px]"
          />
          <button
            type="submit"
            disabled={claimMutation.isPending}
            className="btn-primary text-xs px-5 py-2.5"
          >
            Klaim Tiket
          </button>
        </form>

        {feedback && (
          <div className="mt-4 rounded-2xl border border-[#ebd9e0] bg-white px-4 py-2.5 text-xs font-medium text-[#982d50]">
            {feedback}
          </div>
        )}
      </section>

      {/* Owned Tickets */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#2b1722]">
          Tiket Saya ({data.ownedTickets.length})
        </h2>
        {data.ownedTickets.length === 0 ? (
          <div className="card text-sm text-[#6c5260]">
            Belum ada tiket kegiatan yang kamu miliki.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.ownedTickets.map((t) => (
              <div key={t.id} className="card space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#be416a] bg-[#f6ede9] px-2.5 py-1 rounded-full">
                    {t.ticketCode}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      t.status === 'PAID'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {t.status === 'PAID' ? (
                      <CheckCircle size={13} weight="fill" />
                    ) : (
                      <Clock size={13} />
                    )}
                    <span>{t.status === 'PAID' ? 'Lunas' : 'Menunggu Pembayaran'}</span>
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-[#2b1722]">
                  {t.event.title}
                </h3>
                <p className="text-xs text-[#6c5260]">
                  {t.quota.meetingPointName} · Peserta: {t.participantName}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[#6c5260]">
                  <CalendarBlank size={14} className="text-[#be416a]" />
                  <span>
                    {new Date(t.event.startDate).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </p>

                {t.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => payMutation.mutate(t.id)}
                    className="btn-primary text-xs px-4 py-2"
                  >
                    Bayar QRIS (Simulasi)
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bought for Others */}
      {data.boughtForOthers.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Tiket yang Didaftarkan untuk Orang Lain (
            {data.boughtForOthers.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.boughtForOthers.map((t) => (
              <div key={t.id} className="card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#743e5c]">
                    <Ticket size={15} />
                    {t.ticketCode}
                  </span>
                  <span className="tag text-[11px]">Bagikan ke Peserta</span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#2b1722]">
                  {t.event.title}
                </h3>
                <p className="text-xs text-[#6c5260]">
                  Peserta: {t.participantName} ({t.participantWhatsapp})
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
