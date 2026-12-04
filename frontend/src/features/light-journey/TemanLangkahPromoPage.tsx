import {
  ArrowRight,
  CalendarCheck,
  CheckCircle,
  Heart,
  MoonStars,
  Sparkle,
  Star,
  UserPlus,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { ShareButton } from '../../components/ui/ShareModal';

const highlights = [
  {
    icon: CalendarCheck,
    title: 'Tracker Amalan & Kalender Hijriah',
    desc: 'Catat shalat wajib, sunnah, tilawah, dzikir, dan sedekah harian dengan penanggalan Hijriah & Masehi.',
  },
  {
    icon: Heart,
    title: 'Kabar Hati (Mood Check-In)',
    desc: 'Ekspresikan perasaanmu setiap hari dan dapatkan pesan penguat hati yang relevan dan menenangkan.',
  },
  {
    icon: MoonStars,
    title: 'Mode Haid Ramah Muslimah',
    desc: 'Aktifkan mode haid saat berhalangan agar ritme ibadah dan catatan konsistensimu tetap terjaga tanpa rasa bersalah.',
  },
  {
    icon: Star,
    title: 'Bintang Kebaikan & Lencana',
    desc: 'Kumpulkan bintang dari setiap amalan harian sebagai bentuk apresiasi atas langkah kecil yang istiqamah.',
  },
];

export function TemanLangkahPromoPage() {
  return (
    <div className="bg-gradient-to-b from-[#fbf6f8] via-white to-[#fbf6f8]">
      <SeoHead
        title="Teman Langkah — Tracker Ibadah & Kabar Hati Muslimah"
        description="Catat amalan shalat, tilawah, dzikir, kabar hati, dan mode haid ramah muslimah di Teman Langkah."
      />
      {/* Hero Promo */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <span className="section-label inline-flex items-center gap-1.5">
              <Sparkle size={14} weight="fill" />
              Teman Langkah · Ruang Istiqamah Harian
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-[#2b1722]">
              Jaga Langkah Kecilmu Menuju Hati yang Lebih Tenang
            </h1>
            <p className="text-base leading-relaxed text-[#6c5260]">
              <strong>Teman Langkah</strong> adalah ruang ibadah pribadi untuk
              membantumu mencatat amalan harian, merawat kabar hati, dan
              membangun konsistensi ibadah tanpa tekanan — khusus dirancang
              untuk keseharian muslimah.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register" className="btn-primary">
                <UserPlus size={18} />
                Daftar Gratis Sekarang
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn-secondary">
                <span className="hover:underline">
                  Sudah Punya Akun? Masuk
                </span>
              </Link>
            </div>
            <p className="text-xs text-[#6c5260]">
              Gratis selamanya · Data ibadah tersimpan aman di akunmu.
            </p>
          </div>

          {/* Interactive Preview Mockup Card */}
          <div className="card bg-petal-soft p-6 sm:p-8 space-y-5 border border-rose-200/80 shadow-sm">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                  Pratinjau Harian
                </p>
                <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                  Langkah Hari Ini
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-100">
                <Star size={14} weight="fill" className="text-amber-500" />
                +25 Bintang
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { label: 'Shalat Subuh & Dzikir Pagi', done: true },
                { label: 'Tilawah Al-Qur’an (1 Halaman)', done: true },
                { label: 'Sedekah Subuh / Kebaikan Harian', done: true },
                { label: 'Shalat Dhuha & Muhasabah Sore', done: false },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-rose-100"
                >
                  <span
                    className={`text-sm font-medium ${
                      item.done
                        ? 'text-[#2b1722]'
                        : 'text-[#6c5260]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <CheckCircle
                    size={20}
                    weight={item.done ? 'fill' : 'regular'}
                    className={
                      item.done ? 'text-emerald-600' : 'text-rose-200'
                    }
                  />
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-white/90 p-4 border border-rose-100">
              <p className="text-xs font-semibold text-rose-700">
                Kabar Hati Hari Ini: Tenang & Bersyukur
              </p>
              <p className="mt-1 text-xs italic text-[#6c5260]">
                “Allah tidak membebani seseorang melainkan sesuai dengan
                kesanggupannya. Teruslah melangkah walau perlahan.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="section-label">Kenapa Teman Langkah?</span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
            Fitur yang Dirancang untuk Menguatkan, Bukan Menghakimi
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((h) => {
            const Icon = h.icon;
            return (
              <div key={h.title} className="card space-y-3">
                <span className="feature-icon">
                  <Icon size={22} weight="duotone" />
                </span>
                <h3 className="font-display text-lg font-semibold text-[#2b1722]">
                  {h.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#6c5260]">
                  {h.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <div className="card bg-petal-soft text-center py-10 px-6 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
            Siap Memulai Langkah Pertamamu?
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[#6c5260]">
            Buat akun dalam hitungan detik dan akses tracker ibadah harian,
            ruang tadabbur, kelas pembinaan, serta kegiatan komunitas Temani
            Hati.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/register" className="btn-primary">
              Buat Akun Sekarang
            </Link>
            <Link to="/login" className="btn-secondary">
              Masuk ke Akun
            </Link>
            <ShareButton
              title="Teman Langkah - Temani Hati"
              description="Tracker ibadah harian, kabar hati, dan mode haid ramah muslimah"
              label="Bagikan ke Sahabat"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
