import {
  ArrowRight,
  BookOpen,
  BookOpenText,
  CalendarHeart,
  Compass,
  GraduationCap,
  HandsClapping,
  HandsPraying,
  HeartStraight,
  Notebook,
  Quotes,
  Sparkle,
  Star,
  UsersThree,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

const partners = [
  'badar',
  'beramalbersama',
  'guidelight',
  'aksiberbagi',
  'highvaluemuslimah',
  'muslimah',
  'nayaracircle',
];

const pillars = [
  {
    icon: UsersThree,
    title: 'Komunitas Hangat',
    desc: 'Ruang ukhuwah tanpa penghakiman untuk saling menguatkan dalam kebaikan.',
    color: '#be416a',
  },
  {
    icon: BookOpen,
    title: 'Belajar & Syariat',
    desc: 'Menimba ilmu agama dan wawasan hidup yang aplikatif serta menenangkan.',
    color: '#743e5c',
  },
  {
    icon: HandsClapping,
    title: 'Saling Mendukung',
    desc: 'Hadir menemani saat lelah dan saling menguatkan di setiap langkah.',
    color: '#c4824d',
  },
  {
    icon: Sparkle,
    title: 'Berdaya Bersama',
    desc: 'Memaksimalkan potensi diri agar memberi dampak nyata bagi sesama.',
    color: '#22a66b',
  },
];

const programs = [
  {
    tag: 'Kelas',
    icon: GraduationCap,
    title: 'Program Belajar Bersama',
    desc: 'Upgrade skill dan ilmu dalam suasana yang hangat dan islami.',
    href: '/courses',
    color: '#be416a',
  },
  {
    tag: 'Event',
    icon: CalendarHeart,
    title: 'Event & Gathering Muslimah',
    desc: 'Kegiatan seru yang terbuka untuk semua muslimah, baik online maupun offline.',
    href: '/events',
    color: '#743e5c',
  },
  {
    tag: 'Fitur',
    icon: HeartStraight,
    title: 'Light Journey & Mood Circle',
    desc: 'Pantau amalan & kondisi hatimu serta temukan circle yang saling menguatkan.',
    href: '/light-journey',
    color: '#c4824d',
  },
];

const spiritualTools = [
  {
    title: 'Al-Qur\'an',
    desc: 'Mushaf 114 surah, terjemahan & audio',
    to: '/quran',
    icon: BookOpenText,
    badge: 'Tanpa daftar',
  },
  {
    title: 'Light Journey',
    desc: 'Pelacak amalan & rekap Hijriah',
    to: '/light-journey',
    icon: Sparkle,
    badge: 'Member',
  },
  {
    title: 'Doa & Dzikir',
    desc: 'Doa harian & Al-Ma\'tsurat',
    to: '/doa',
    icon: HandsPraying,
    badge: 'Tanpa daftar',
  },
  {
    title: 'Ruang Tadabbur',
    desc: 'Catat refleksi ayat harian',
    to: '/tadabbur',
    icon: Notebook,
    badge: 'Member',
  },
  {
    title: 'Arah Kiblat',
    desc: 'Kompas kiblat berbasis kota',
    to: '/kiblat',
    icon: Compass,
    badge: 'Tanpa daftar',
  },
];

const testimonials = [
  {
    name: 'Zulfa Fauzyah Az-zahra',
    role: 'Mahasiswi, 21 tahun',
    initials: 'ZF',
    color: '#be416a',
    quote:
      'Temani Hati benar-benar ruang yang aku cari. Di sini aku bisa jujur soal kondisi mentalku tanpa takut dihakimi. Justru makin kuat imannya!',
    rating: 5,
  },
  {
    name: 'Maurice Aufa',
    role: 'Karyawan Swasta, 24 tahun',
    initials: 'MA',
    color: '#743e5c',
    quote:
      'Programnya padat dan relevan banget. Aku dapat ilmu skill sekaligus tumbuh secara spiritual. Dua-duanya seimbang!',
    rating: 5,
  },
  {
    name: 'Rutri',
    role: 'Karyawan, 28 tahun',
    initials: 'RF',
    color: '#c4824d',
    quote:
      'Bergabung ke Mood Circle adalah keputusan terbaik. Saudari-saudari di sini beneran suportif dan tidak judging. Alhamdulillah!',
    rating: 5,
  },
];

export function HomePage() {
  const doubledPartners = [...partners, ...partners];
  const doubledTestimonials = [...testimonials, ...testimonials];

  return (
    <div>
      {/* 1. Hero — TemaniHati Editorial */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden flex items-center bg-petal-soft"
      >
        <div className="container-xl relative z-10 pt-8 pb-12 sm:pt-14 sm:pb-16 lg:py-20 w-full">
          <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
            {/* Text column */}
            <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
              <div
                className="inline-flex items-center gap-2 sm:gap-3 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full mb-4 sm:mb-6 bg-white/85 backdrop-blur-xs border shadow-sm max-w-full"
                style={{ borderColor: 'rgba(190, 65, 106, 0.18)' }}
              >
                <span className="text-lg sm:text-xl leading-none !font-serif text-[#982d50]">
                  ﷽
                </span>
                <span className="h-3 w-px bg-[#ebd9e0]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-medium tracking-wide truncate text-[#be416a]">
                  Ruang Teduh &amp; Tumbuh Muslimah
                </span>
              </div>

              <h1
                id="hero-heading"
                className="font-display text-3xl sm:text-4xl lg:text-[3.25rem] font-normal leading-[1.2] mb-4 sm:mb-6 max-w-2xl text-[#2b1722]"
              >
                Menemani Langkah,
                <br className="hidden sm:inline" />{' '}
                <span className="italic font-normal text-[#982d50]">
                  Menjaga Hati
                </span>{' '}
                untuk Bertumbuh
              </h1>

              <p className="text-sm sm:text-base lg:text-lg leading-relaxed mb-6 sm:mb-8 max-w-xl mx-auto lg:mx-0 text-[#6c5260]">
                Temani Hati hadir sebagai ruang aman bagi perempuan muslimah
                untuk merawat kesehatan jiwa, saling menguatkan ukhuwah, dan
                berkarya optimal dalam ketenangan syariat.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start w-full sm:w-auto max-w-xs sm:max-w-none">
                <Link to="/komunitas" className="btn-primary">
                  <span>Mulai Perjalananmu</span>
                  <ArrowRight size={16} weight="bold" />
                </Link>
                <Link to="/tentang" className="btn-outline">
                  <span>Mengenal Kami</span>
                </Link>
              </div>
            </div>

            {/* Visual column */}
            <div className="lg:col-span-5 relative flex justify-center items-center mt-2 lg:mt-0">
              <div className="relative w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[380px] mx-auto">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-2 translate-y-2 sm:translate-x-3 sm:translate-y-3 rounded-t-[100px] sm:rounded-t-[140px] rounded-b-2xl sm:rounded-b-3xl pointer-events-none"
                  style={{
                    background: '#f6ede9',
                    border: '1px solid rgba(235, 217, 224, 0.8)',
                  }}
                />
                <div className="relative z-10 rounded-t-[100px] sm:rounded-t-[140px] rounded-b-2xl sm:rounded-b-3xl overflow-hidden bg-white shadow-xl border-4 sm:border-[5px] border-white">
                  <img
                    src="/image/hero.jpeg"
                    alt="Muslimah yang tersenyum, berdaya, dan berkarya dalam lingkungan yang islami"
                    className="w-full h-auto aspect-[4/5] object-cover"
                  />

                  <div
                    className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 shadow-md border flex items-center gap-2.5 sm:gap-3"
                    style={{ borderColor: 'rgba(235, 217, 224, 0.8)' }}
                  >
                    <div
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'rgba(190, 65, 106, 0.1)',
                        color: '#be416a',
                      }}
                    >
                      <HeartStraight size={20} weight="duotone" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-tight truncate text-[#2b1722]">
                        Safe Space Muslimah
                      </p>
                      <p className="text-[10px] sm:text-[11px] leading-tight mt-0.5 truncate text-[#6c5260]">
                        Didampingi empati &amp; ukhuwah
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Quiet Pillars */}
          <div
            className="mt-10 sm:mt-14 lg:mt-16 pt-6 sm:pt-8 border-t"
            style={{ borderColor: 'rgba(235, 217, 224, 0.6)' }}
          >
            <div className="grid grid-cols-3 divide-x divide-[#ebd9e0] max-w-3xl mx-auto text-center">
              <div className="px-2 sm:px-4">
                <p className="font-display text-base sm:text-xl lg:text-2xl font-semibold leading-tight text-[#2b1722]">
                  Ukhuwah
                </p>
                <p className="text-[11px] sm:text-xs mt-1 leading-snug text-[#6c5260]">
                  Saling menguatkan
                </p>
              </div>
              <div className="px-2 sm:px-4">
                <p className="font-display text-base sm:text-xl lg:text-2xl font-semibold leading-tight text-[#2b1722]">
                  Syariat
                </p>
                <p className="text-[11px] sm:text-xs mt-1 leading-snug text-[#6c5260]">
                  Koridor islami
                </p>
              </div>
              <div className="px-2 sm:px-4">
                <p className="font-display text-base sm:text-xl lg:text-2xl font-semibold leading-tight text-[#2b1722]">
                  Berdaya
                </p>
                <p className="text-[11px] sm:text-xs mt-1 leading-snug text-[#6c5260]">
                  Tumbuh berdampak
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Partner / Trust Logos Marquee */}
      <section
        aria-label="Mitra dan komunitas yang telah bergabung"
        className="py-10 overflow-hidden bg-[#faf6f4] border-y border-[#ebd9e0]/60"
      >
        <div className="container-xl mb-6">
          <p className="text-center text-[11px] font-semibold tracking-widest uppercase text-[#6c5260]">
            Mitra &amp; Teman Bertumbuh
          </p>
        </div>
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to right, #faf6f4, transparent)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to left, #faf6f4, transparent)' }}
          />
          <div
            className="flex items-center gap-14 animate-marquee w-max"
            aria-hidden="true"
          >
            {doubledPartners.map((name, idx) => (
              <img
                key={`${name}-${idx}`}
                src={`/image/partner/${name}.png`}
                alt={name}
                className="object-contain opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300 rounded max-h-10 w-auto"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. About Teaser */}
      <section aria-labelledby="about-heading" className="py-20 sm:py-28 bg-white">
        <div className="container-xl">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 relative order-2 lg:order-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {pillars.map(({ icon: Icon, title, desc, color }, idx) => (
                  <div
                    key={title}
                    className="rounded-2xl p-5 sm:p-6 bg-[#faf6f4] transition-all duration-300 hover:bg-white hover:shadow-md group"
                    style={{ border: '1px solid rgba(235, 217, 224, 0.7)' }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                        style={{ background: `${color}14`, color }}
                        aria-hidden="true"
                      >
                        <Icon size={24} weight="duotone" />
                      </div>
                      <span className="font-display italic text-xs text-[#8a6e7d] opacity-75">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-base mb-1.5 transition-colors group-hover:text-[#982d50] text-[#2b1722]">
                      {title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#6c5260]">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <span className="section-label">Tentang Temani Hati</span>
              <h2 id="about-heading" className="section-heading mb-6 text-3xl sm:text-4xl lg:text-[3.25rem] font-semibold">
                Menemani Setiap Langkah Menuju Muslimah yang{' '}
                <span className="italic font-normal text-[#982d50]">
                  Berdaya
                </span>
              </h2>
              <blockquote className="pl-4 border-l-2 border-[#ebd9e0] mb-6 italic text-[#2b1722] text-lg font-display">
                &ldquo;Menjadi muslimah bukan berarti harus terbatas, melainkan
                saatnya memaksimalkan potensi diri dengan jiwa yang tenang dan
                terjaga.&rdquo;
              </blockquote>
              <p className="text-base leading-relaxed mb-5 text-[#6c5260]">
                Temani Hati bukan sekadar ruang bercerita. Kami hadir sebagai
                ekosistem bertumbuh, merawat kesehatan mental, dan menguatkan
                kapasitas diri dalam bingkai syariat yang hangat dan
                menenteramkan.
              </p>
              <p className="text-base leading-relaxed mb-8 text-[#6c5260]">
                Kami berkomitmen menemani langkah kecilmu menuju pribadi yang
                lebih utuh, mandiri, dan berfaedah untuk sesama.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/tentang" className="btn-primary">
                  <span>Kenali Lebih Dalam</span>
                  <ArrowRight size={16} weight="bold" />
                </Link>
                <Link to="/komunitas" className="btn-outline">
                  <span>Jelajahi Program</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Programs Showcase */}
      <section
        aria-labelledby="programs-heading"
        className="py-20 sm:py-24 bg-[#faf6f4] border-t border-[#ebd9e0]/60"
      >
        <div className="container-xl">
          <header className="text-center max-w-xl mx-auto mb-14">
            <span className="section-label">Pilihan Program</span>
            <h2 id="programs-heading" className="section-heading mb-4 text-3xl sm:text-4xl lg:text-[3.25rem] font-semibold">
              Pilih{' '}
              <span className="italic font-normal text-[#982d50]">
                Perjalanan
              </span>{' '}
              Terbaikmu
            </h2>
            <p className="text-base text-[#6c5260]">
              Setiap muslimah memiliki fase hidup yang berharga. Temukan ruang
              dan program yang paling selaras dengan kebutuhan hatimu.
            </p>
          </header>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
            {programs.map(({ tag, icon: Icon, title, desc, href, color }) => (
              <li key={title}>
                <Link
                  to={href}
                  className="card card-hover group flex flex-col h-full no-underline"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                      style={{ background: `${color}14`, color }}
                    >
                      <Icon size={24} weight="duotone" />
                    </div>
                    <span
                      className="tag text-xs"
                      style={{
                        color,
                        background: `${color}10`,
                        borderColor: `${color}25`,
                      }}
                    >
                      {tag}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-xl mb-3 group-hover:text-[#982d50] transition-colors text-[#2b1722]">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed flex-1 text-[#6c5260]">
                    {desc}
                  </p>
                  <span
                    className="mt-6 text-sm font-semibold inline-flex items-center gap-1.5"
                    style={{ color }}
                  >
                    <span>Pelajari selengkapnya</span>
                    <ArrowRight
                      size={15}
                      weight="bold"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Utilitas Ibadah & Fitur Interaktif */}
          <div className="mt-14 pt-12 border-t border-[#ebd9e0]/70">
            <div className="text-center max-w-lg mx-auto mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#be416a]">
                Ruang Ibadah Harian
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#2b1722]">
                Akses Cepat Utilitas Spiritual
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {spiritualTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.to}
                    to={tool.to}
                    className="card card-hover !p-5 flex items-center gap-4 group"
                  >
                    <span className="feature-icon !w-11 !h-11 !rounded-xl">
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-base font-semibold text-[#2b1722] group-hover:text-[#be416a] transition-colors">
                          {tool.title}
                        </p>
                        <span className="tag !text-[10px] !px-2 !py-0.5">
                          {tool.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#6c5260] truncate mt-0.5">
                        {tool.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Marquee */}
      <section
        aria-labelledby="testimonials-heading"
        className="py-20 sm:py-28 overflow-hidden bg-[#faf6f4] border-y border-[#ebd9e0]/60"
      >
        <div className="container-xl mb-14">
          <header className="text-center max-w-xl mx-auto">
            <span className="section-label">Suara Sahabat</span>
            <h2 id="testimonials-heading" className="section-heading mb-4 text-3xl sm:text-4xl lg:text-[3.25rem] font-semibold">
              Ruang Cerita &amp;{' '}
              <span className="italic font-normal text-[#982d50]">
                Ukhuwah
              </span>
            </h2>
            <p className="text-base text-[#6c5260]">
              Suara jujur dari para muslimah yang telah menemukan teman
              perjalanan dalam merawat hati.
            </p>
          </header>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to right, #faf6f4, transparent)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to left, #faf6f4, transparent)' }}
          />

          <div className="flex gap-6 animate-marquee w-max">
            {doubledTestimonials.map(
              ({ name, role, initials, color, quote, rating }, i) => (
                <article
                  key={`${name}-${i}`}
                  className="card flex flex-col justify-between p-7 w-[320px] sm:w-[360px] bg-white"
                  aria-hidden={i >= testimonials.length ? true : undefined}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex gap-1">
                        {Array.from({ length: rating }).map((_, sIdx) => (
                          <Star
                            key={sIdx}
                            size={15}
                            weight="fill"
                            className="text-amber-500/85"
                          />
                        ))}
                      </div>
                      <Quotes
                        size={26}
                        weight="duotone"
                        className="text-rose-300/70"
                      />
                    </div>
                    <blockquote>
                      <p className="text-sm leading-relaxed italic mb-6 font-display text-[#2b1722]">
                        &ldquo;{quote}&rdquo;
                      </p>
                    </blockquote>
                  </div>

                  <footer className="flex items-center gap-3.5 pt-4 border-t border-[#ebd9e0]/60">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold tracking-wider flex-shrink-0"
                      style={{ background: `${color}14`, color }}
                    >
                      {initials}
                    </div>
                    <div>
                      <p className="font-semibold text-sm leading-tight text-[#2b1722]">
                        {name}
                      </p>
                      <p className="text-xs mt-0.5 text-[#6c5260]">{role}</p>
                    </div>
                  </footer>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section
        aria-labelledby="cta-heading"
        className="relative py-24 sm:py-28 overflow-hidden text-center text-white"
        style={{
          background: 'linear-gradient(145deg, #3d1728 0%, #220b17 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-20"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] rounded-full blur-3xl bg-rose-400" />
        </div>

        <div className="container-xl relative z-10 max-w-2xl mx-auto">
          <h2
            id="cta-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight mb-5 text-white"
          >
            Setiap Langkah Kebaikanmu,
            <br />
            <span className="italic text-rose-200">
              Pantas untuk Ditemani
            </span>
          </h2>
          <p
            className="text-base sm:text-lg opacity-90 mb-10 max-w-xl mx-auto leading-relaxed"
            style={{ color: 'rgba(246, 237, 233, 0.85)' }}
          >
            Ribuan muslimah telah melangkah bersama. Kini giliranmu untuk
            bertumbuh, menjaga hati, dan berkarya dalam suasana yang aman dan
            menenangkan.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white font-medium text-sm transition-all hover:bg-rose-50 shadow-md text-[#3d1728]"
            >
              <span>Bergabung Sekarang</span>
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              to="/tentang"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full border font-medium text-sm text-white transition-all hover:bg-white/10"
              style={{ borderColor: 'rgba(255, 255, 255, 0.3)' }}
            >
              <span>Mengenal Kami</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
