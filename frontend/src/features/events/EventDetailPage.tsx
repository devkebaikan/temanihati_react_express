import {
  ArrowLeft,
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  MapPin,
  Receipt,
  Ticket,
  Users,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { ImageLightbox } from '../../components/ui/ImageLightbox';
import { ShareButton } from '../../components/ui/ShareModal';
import { useAuthStore } from '../../stores/authStore';
import { fetchEventBySlug } from './eventsApi';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const user = useAuthStore((s) => s.user);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { data: event, isLoading } = useQuery({
    queryKey: ['events', 'detail', slug, user?.id],
    queryFn: () => fetchEventBySlug(slug || ''),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="card text-sm text-[#6c5260]">Memuat detail kegiatan...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-sm text-[#6c5260]">Kegiatan tidak ditemukan.</p>
        <Link to="/events" className="btn-secondary mt-4 inline-flex">
          Kembali ke Daftar Kegiatan
        </Link>
      </div>
    );
  }

  const reg = event.userRegistration;
  const hasAvailableQuota = event.quotas.some((q) => q.remainingQuota > 0);
  const isExpired = new Date() > new Date(event.endDate);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <SeoHead
        title={event.title}
        description={event.description.slice(0, 155)}
        image={event.bannerUrl}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: event.title,
          description: event.description,
          startDate: event.startDate,
          endDate: event.endDate,
          eventAttendanceMode: event.isOnline
            ? 'https://schema.org/OnlineEventAttendanceMode'
            : 'https://schema.org/OfflineEventAttendanceMode',
          location: event.location
            ? { '@type': 'Place', name: event.location }
            : undefined,
        }}
      />
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6c5260] hover:text-[#2b1722]"
      >
        <ArrowLeft size={16} />
        Kembali ke Daftar Kegiatan
      </Link>

      <section className="card overflow-hidden !p-0">
        {event.bannerUrl && (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="group relative block w-full overflow-hidden focus:outline-none"
            title="Klik untuk melihat gambar penuh"
          >
            <img
              src={event.bannerUrl}
              alt={event.title}
              className="h-56 sm:h-72 lg:h-96 w-full object-cover transition duration-300 group-hover:scale-[1.01] cursor-zoom-in"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              Klik untuk perbesar
            </span>
          </button>
        )}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-label !mb-0">
              {event.isOnline ? 'Kegiatan Online' : 'Kegiatan Offline'}
            </span>
            {isExpired && (
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                Kegiatan Berakhir
              </span>
            )}
            {reg?.status === 'PAID' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle size={14} weight="fill" /> Sudah Terdaftar
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#2b1722]">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-[#6c5260]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarBlank size={16} className="text-rose-500" />
              {new Date(event.startDate).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={16} className="text-rose-500" />
              {event.location || (event.isOnline ? 'Online' : 'TBA')}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#4a3240] whitespace-pre-line">
            {event.description}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="card lg:col-span-3 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Kategori Kuota & Harga
          </h2>
          <div className="space-y-2.5">
            {event.quotas.map((q) => {
              const soldOut = q.remainingQuota <= 0;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-3.5 ${
                    soldOut
                      ? 'border-gray-200 bg-gray-50 opacity-60'
                      : 'border-rose-100 bg-white'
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
                      : `Sisa kuota: ${q.remainingQuota} / ${q.maxQuota}`}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card lg:col-span-2 h-fit space-y-4">
          {reg?.status === 'PAID' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                <CheckCircle size={20} weight="fill" />
                Sudah Terdaftar di Kegiatan Ini
              </div>
              <p className="text-xs text-[#6c5260]">
                Kategori: <strong>{reg.meetingPointName}</strong>
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 font-mono text-sm font-bold text-emerald-800 border border-emerald-200">
                <Ticket size={16} />
                {reg.ticketCode}
              </div>
              <Link
                to="/tickets"
                className="btn-secondary w-full justify-center text-xs"
              >
                Lihat Tiket Saya
              </Link>
            </div>
          ) : reg?.status === 'PENDING' ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm">
                <Receipt size={20} weight="fill" />
                Menunggu Pembayaran
              </div>
              <p className="text-xs text-[#6c5260]">
                Kamu sudah terdaftar dengan kode tiket{' '}
                <strong>{reg.ticketCode}</strong>. Selesaikan pembayaran pada
                invoice yang tersedia.
              </p>
              {reg.invoice ? (
                <Link
                  to={`/invoices/${reg.invoice.id}`}
                  className="btn-primary w-full justify-center text-xs"
                >
                  Buka Invoice Pembayaran
                </Link>
              ) : (
                <Link
                  to="/tickets"
                  className="btn-primary w-full justify-center text-xs"
                >
                  Lihat Tiket Saya
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                Pendaftaran Kegiatan
              </h2>
              <p className="text-xs text-[#6c5260]">
                {isExpired
                  ? 'Kegiatan ini telah berakhir sehingga pendaftaran sudah ditutup.'
                  : hasAvailableQuota
                    ? 'Lengkapi data diri peserta di halaman pendaftaran untuk mendapatkan tiket kegiatan.'
                    : 'Maaf, seluruh kuota kegiatan ini sudah penuh.'}
              </p>
              {!isExpired && hasAvailableQuota && (
                <Link
                  to={user ? `/events/${event.slug}/register` : '/login'}
                  className="btn-primary w-full justify-center text-sm"
                >
                  {user ? (
                    <>
                      Daftar Kegiatan Sekarang <ArrowRight size={16} />
                    </>
                  ) : (
                    'Masuk untuk Mendaftar'
                  )}
                </Link>
              )}
            </div>
          )}

          <div className="border-t border-rose-100 pt-3">
            <ShareButton
              title={event.title}
              description="Yuk ikuti kegiatan bersama Temani Hati"
              label="Bagikan Kegiatan Ini"
              className="btn-secondary gap-6 flex items-center justify-center  w-full text-xs"
            />
          </div>
        </section>
      </div>

      <ImageLightbox
        src={previewOpen ? event.bannerUrl : null}
        alt={event.title}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
