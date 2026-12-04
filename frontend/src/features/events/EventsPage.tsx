import {
  CalendarBlank,
  MagnifyingGlass,
  MapPin,
  Users,
  VideoCamera,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublicEvents } from './eventsApi';

type ModeFilter = 'all' | 'offline' | 'online';

export function EventsPage() {
  const [mode, setMode] = useState<ModeFilter>('all');
  const [search, setSearch] = useState('');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'public', mode, search],
    queryFn: () =>
      fetchPublicEvents({
        mode,
        q: search.trim() || undefined,
      }),
  });

  return (
    <div className="container-xl py-8 sm:py-12">
      <section className="card bg-petal-soft">
        <span className="section-label">Kegiatan &amp; Gathering</span>
        <h1 className="font-display text-xl font-semibold text-[#2b1722] sm:text-4xl">
          Kegiatan Komunitas Temani Hati
        </h1>
        <p className="mt-1.5 text-sm text-[#6c5260] max-w-2xl">
          Ikuti kegiatan offline maupun online yang hangat untuk mempererat
          ukhuwah dan menumbuhkan jiwa.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c5260]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kegiatan atau lokasi..."
              className="input-pill pl-11"
            />
          </div>

          <div className="inline-flex rounded-full border justify-between border-[#ebd9e0] bg-white p-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'offline', label: 'Offline' },
              { id: 'online', label: 'Online' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id as ModeFilter)}
                className={`rounded-full px-3.5 py-1.5 w-full text-xs font-semibold transition-colors ${
                  mode === tab.id
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-[#ebd9e0] bg-white"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="card text-center text-sm text-[#6c5260]">
            Belum ada kegiatan yang cocok dengan filter tersebut.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {events.map((ev) => (
              <Link
                key={ev.id}
                to={`/events/${ev.slug}`}
                className="card card-hover group flex flex-col justify-between overflow-hidden !p-0 no-underline"
              >
                <div>
                  {ev.bannerUrl ? (
                    <div className="aspect-video w-full overflow-hidden bg-[#f6ede9]">
                      <img
                        src={ev.bannerUrl}
                        alt={ev.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : null}

                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="tag text-[11px] inline-flex items-center gap-1">
                        {ev.isOnline ? (
                          <VideoCamera size={13} />
                        ) : (
                          <MapPin size={13} />
                        )}
                        <span>{ev.isOnline ? 'Online' : 'Offline'}</span>
                      </span>
                      <span className="text-xs font-semibold text-[#be416a]">
                        {ev.minPriceIdr === 0
                          ? 'Gratis'
                          : `Mulai Rp ${ev.minPriceIdr.toLocaleString('id-ID')}`}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-semibold text-[#2b1722] group-hover:text-[#be416a] transition-colors leading-snug">
                      {ev.title}
                    </h2>

                    <p className="mt-2 text-sm text-[#6c5260] line-clamp-3 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 mx-6 mb-6 pt-4 border-t border-[#ebd9e0]/60 space-y-1.5 text-xs text-[#6c5260]">
                  <p className="flex items-center gap-1.5">
                    <CalendarBlank size={14} className="text-[#be416a]" />
                    <span>
                      {new Date(ev.startDate).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </p>
                  {ev.location && (
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin size={14} className="text-[#be416a] shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <Users size={14} className="text-[#be416a]" />
                    <span>
                      Terisi {ev.totalBooked}/{ev.totalMaxQuota} peserta
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
