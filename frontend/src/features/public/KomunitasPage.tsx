import {
  CalendarHeart,
  ChartLineUp,
  CheckCircle,
  GraduationCap,
  HeartStraight,
  Notebook,
  UsersThree,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

const programs = [
  {
    id: 'kelas',
    icon: GraduationCap,
    tag: 'Kelas',
    title: 'Program Belajar Bersama',
    desc: 'Sesi belajar mingguan yang memadukan skill praktis dan nilai-nilai Islam. Mulai dari public speaking, produktivitas, hingga manajemen emosi dalam suasana hangat dan suportif.',
    features: [
      'Webinar mingguan',
      'Materi downloadable',
      'Sertifikat kelulusan',
      'Forum diskusi',
    ],
    color: '#be416a',
    to: '/courses',
  },
  {
    id: 'event',
    icon: CalendarHeart,
    tag: 'Event',
    title: 'Event & Gathering Muslimah',
    desc: 'Kegiatan seru yang terbuka untuk semua muslimah, mulai dari workshop offline, talkshow inspiratif, hingga retreat spiritual untuk mempererat ukhuwah.',
    features: [
      'Offline & online',
      'Networking session',
      'Workshop praktis',
      'Inspirational talk',
    ],
    color: '#743e5c',
    to: '/events',
  },
  {
    id: 'mood-tracker',
    icon: ChartLineUp,
    tag: 'Fitur',
    title: 'Mood Tracker Islami & Light Journey',
    desc: 'Pantau kondisi emosimu setiap hari. Kenali pola perasaanmu, identifikasi pemicunya, dan temukan strategi islami untuk menjaga keseimbangan jiwa.',
    features: [
      'Tracking harian',
      'Analisis pola emosi',
      'Tips islami',
      'Pengingat dzikir',
    ],
    color: '#be416a',
    to: '/light-journey',
  },
  {
    id: 'journaling',
    icon: Notebook,
    tag: 'Fitur',
    title: 'Jurnal Harian & Ruang Tadabbur',
    desc: 'Ruang pribadi untuk menuangkan isi hati, mensyukuri nikmat, dan mengevaluasi perjalanan spiritualmu. Dilengkapi refleksi ayat Al-Qur\'an setiap harinya.',
    features: [
      'Jurnal privat',
      'Prompt refleksi',
      'Jurnal syukur',
      'Review mingguan',
    ],
    color: '#c4824d',
    to: '/tadabbur',
  },
  {
    id: 'mood-circle',
    icon: UsersThree,
    tag: 'Komunitas',
    title: 'Mood Circle & Ta\'akhi',
    desc: 'Circle kecil beranggotakan 5-8 muslimah yang saling menguatkan saat kondisi sedang tidak baik-baik saja. Bukti nyata bahwa ukhuwah selalu ada.',
    features: [
      'Grup kecil & intim',
      'Dipandu fasilitator',
      'Pertemuan rutin',
      'Anonimitas terjaga',
    ],
    color: '#be416a',
    to: '/light-journey',
  },
  {
    id: 'konseling',
    icon: HeartStraight,
    tag: 'Support',
    title: 'Dukungan Langsung',
    desc: 'Akses ke pendamping terlatih yang siap menemanimu melewati masa sulit dengan pendekatan islami, empatik, dan tanpa penghakiman.',
    features: [
      '1-on-1 session',
      'Pendamping terlatih',
      'Pendekatan islami',
      'Rahasia terjaga',
    ],
    color: '#743e5c',
    to: '/register',
  },
];

export function KomunitasPage() {
  return (
    <div>
      <section
        aria-labelledby="community-heading"
        className="py-20 sm:py-28 text-center"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, #f6ede9 0%, #faf6f4 70%)',
          borderBottom: '1px solid rgba(235, 217, 224, 0.6)',
        }}
      >
        <div className="container-xl max-w-3xl mx-auto">
          <span className="section-label">Program &amp; Komunitas</span>
          <h1
            id="community-heading"
            className="section-heading mt-2 mb-6 text-3xl sm:text-4xl lg:text-[3.25rem]"
          >
            Pilih Jalanmu,
            <br />
            <span className="italic font-normal text-[#982d50]">
              Kami Temani
            </span>
          </h1>
          <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto text-[#6c5260]">
            Setiap muslimah memiliki fase dan kebutuhan yang berharga. Di sini
            tersedia berbagai ruang dan program hangat yang dirancang khusus
            untuk mendampingi langkahmu.
          </p>
        </div>
      </section>

      <section aria-label="Daftar program dan fitur" className="py-20 sm:py-28 bg-white">
        <div className="container-xl">
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {programs.map(
              ({ id, icon: Icon, tag, title, desc, features, color, to }) => (
                <li key={id} id={id}>
                  <Link
                    to={to}
                    className="card card-hover h-full flex flex-col p-8 no-underline"
                  >
                    <div className="flex items-start gap-4 mb-5">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}14`, color }}
                        aria-hidden="true"
                      >
                        <Icon size={24} weight="duotone" />
                      </div>
                      <div>
                        <span
                          className="tag text-xs mb-2 inline-block"
                          style={{
                            color,
                            background: `${color}10`,
                            borderColor: `${color}25`,
                          }}
                        >
                          {tag}
                        </span>
                        <h2 className="font-display font-semibold text-xl leading-tight text-[#2b1722]">
                          {title}
                        </h2>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed mb-6 text-[#6c5260]">
                      {desc}
                    </p>

                    <ul className="space-y-2.5 mt-auto pt-4 border-t border-[#ebd9e0]/60">
                      {features.map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2.5 text-sm text-[#2b1722]"
                        >
                          <CheckCircle
                            size={17}
                            weight="duotone"
                            className="flex-shrink-0"
                            style={{ color }}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
