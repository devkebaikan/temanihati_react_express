import {
  BookOpenText,
  CalendarBlank,
  Compass,
  GraduationCap,
  HandsPraying,
  Heart,
  Notebook,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

const quickModules = [
  {
    title: 'Al-Qur\'an',
    desc: 'Mushaf 114 surah, terjemahan, & audio',
    to: '/quran',
    icon: BookOpenText,
    badge: 'Tanpa daftar',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Light Journey',
    desc: 'Catat amalan harian & rekap Hijriah',
    to: '/light-journey',
    icon: Sparkle,
    badge: 'Perlu masuk',
    badgeClass: 'bg-rose-50 text-rose-700',
  },
  {
    title: 'Doa & Dzikir',
    desc: 'Kumpulan doa harian & Al-Ma\'tsurat',
    to: '/doa',
    icon: HandsPraying,
    badge: 'Tanpa daftar',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Guardian of Light',
    desc: 'Jaga hafalan & jadwal murojaah harian',
    to: '/gotl',
    icon: ShieldCheck,
    badge: 'Perlu masuk',
    badgeClass: 'bg-rose-50 text-rose-700',
  },
  {
    title: 'Ruang Tadabbur',
    desc: 'Catat refleksi ayat & hikmah harian',
    to: '/tadabbur',
    icon: Notebook,
    badge: 'Perlu masuk',
    badgeClass: 'bg-rose-50 text-rose-700',
  },
  {
    title: 'Kelas Belajar',
    desc: 'Materi terstruktur & kelas rekaman',
    to: '/courses',
    icon: GraduationCap,
    badge: 'Gratis & Berbayar',
    badgeClass: 'bg-cream-100 text-cream-800',
  },
  {
    title: 'Kegiatan',
    desc: 'Event komunitas online & offline',
    to: '/events',
    icon: CalendarBlank,
    badge: 'Terbuka',
    badgeClass: 'bg-mauve-50 text-mauve-700',
  },
  {
    title: 'Arah Kiblat',
    desc: 'Penentu arah kiblat berbasis kota',
    to: '/kiblat',
    icon: Compass,
    badge: 'Tanpa daftar',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
];

export function HomePage() {
  return (
    <div>
      {/* Hero Section (Desktop Editorial + Mobile Greeting) */}
      <section className="bg-hero-gradient border-b border-rose-100/80">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/80 px-3.5 py-1 text-xs font-medium text-rose-800 shadow-card">
              <Heart size={14} weight="fill" className="text-rose-500" />
              <span>Assalamu&apos;alaikum · Ruang Tenang Bersama Al-Qur&apos;an</span>
            </span>

            <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#2b1722] sm:text-5xl">
              Menemani langkah kecilmu menuju hati yang lebih tenang.
            </h1>

            <p className="mt-4 text-base text-[#6c5260] sm:text-lg">
              Mulai dari membaca Al-Qur&apos;an, mencatat amalan harian di{' '}
              <span className="font-medium text-rose-800">Light Journey</span>,
              menjaga hafalan, hingga menulis tadabbur dalam satu ruang yang lembut
              dan terjaga privasinya.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-cta-gradient px-6 py-3 text-sm font-semibold text-white shadow-soft hover:opacity-95 transition-opacity"
              >
                <Sparkle size={18} weight="fill" />
                <span>Mulai Perjalananmu</span>
              </Link>
              <Link
                to="/quran"
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-6 py-3 text-sm font-semibold text-rose-800 hover:bg-rose-50 transition-colors"
              >
                <BookOpenText size={18} />
                <span>Buka Mushaf</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modul & Fitur Utama */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
              Ekosistem TemaniHati
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#2b1722] sm:text-3xl">
              Yang Bisa Kamu Buka Sekarang
            </h2>
          </div>
          <p className="text-sm text-[#6c5260]">
            Utilitas ibadah tersedia langsung tanpa daftar, fitur pelacakan tersimpan aman di akunmu.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blush-50 text-rose-600 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                      <Icon size={22} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${mod.badgeClass}`}
                    >
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#2b1722]">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#6c5260]">{mod.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
