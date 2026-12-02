import {
  BookOpen,
  Diamond,
  PencilLine,
  ShieldCheck,
} from '@phosphor-icons/react';

const values = [
  {
    icon: ShieldCheck,
    title: 'Safe Space',
    desc: 'Lingkungan bertumbuh yang minim penghakiman dan penuh dukungan nyata.',
  },
  {
    icon: Diamond,
    title: 'Berdaya',
    desc: 'Memperkuat kapasitas diri secara mental, spiritual, dan profesional.',
  },
  {
    icon: PencilLine,
    title: 'Berkarya',
    desc: 'Mendorong setiap muslimah untuk menciptakan dampak positif di sekitarnya.',
  },
  {
    icon: BookOpen,
    title: 'Bersyariat',
    desc: 'Memastikan setiap langkah tetap berada dalam koridor nilai-nilai Islam.',
  },
];

const team = [
  {
    name: 'Nurul Fajriyah',
    role: 'Team',
    photo: '/image/team/nurul.jpeg',
  },
  {
    name: 'Zanirah Aini',
    role: 'Team',
    photo: '/image/team/ara.jpeg',
  },
  {
    name: 'Ken Cita Mundy Bidari',
    role: 'Team',
    photo: '/image/team/ken.jpeg',
  },
  {
    name: 'Mujahidah Elsa',
    role: 'Team',
    photo: '/image/team/elsa.jpeg',
  },
];

export function TentangPage() {
  return (
    <div>
      {/* Page Hero */}
      <section
        aria-labelledby="about-page-heading"
        className="py-20 sm:py-28 text-center"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, #f6ede9 0%, #faf6f4 70%)',
          borderBottom: '1px solid rgba(235, 217, 224, 0.6)',
        }}
      >
        <div className="container-xl max-w-3xl mx-auto">
          <span className="section-label">Tentang Kami</span>
          <h1
            id="about-page-heading"
            className="section-heading mt-2 mb-6 text-3xl sm:text-4xl lg:text-[3.25rem]"
          >
            Setiap Muslimah Berhak
            <br />
            <span className="italic font-normal text-[#982d50]">
              Bertumbuh dan Berdaya
            </span>
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-[#6c5260]">
            Lahir dari keresahan akan terbatasnya wadah upgrade diri yang
            inklusif, kami berkomitmen menjadi kawan perjalanan bagi setiap
            muslimah dalam mengeksplorasi potensi diri agar mampu memberikan
            dampak nyata dengan tetap mengikuti nilai-nilai Islam. Menjadi teman
            untuk mempersiapkan diri menjadi muslimah yang lebih siap untuk
            berkontribusi bagi diri sendiri ataupun orang lain.
          </p>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-heading" className="py-20 sm:py-24 bg-white">
        <div className="container-xl">
          <header className="text-center max-w-xl mx-auto mb-14">
            <span className="section-label">Nilai Kami</span>
            <h2 id="values-heading" className="section-heading">
              Pilar yang Kami Pegang
            </h2>
          </header>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="card text-center">
                <div className="feature-icon mx-auto mb-5">
                  <Icon size={26} weight="duotone" />
                </div>
                <h3 className="font-display font-bold text-xl mb-3 text-[#2b1722]">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6c5260]">{desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section
        aria-labelledby="team-heading"
        className="py-20 sm:py-24 bg-petal-soft"
      >
        <div className="container-xl">
          <header className="text-center max-w-xl mx-auto mb-14">
            <span className="section-label">Tim Kami</span>
            <h2 id="team-heading" className="section-heading">
              Perempuan di Balik Temani Hati
            </h2>
          </header>

          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map(({ name, role, photo }) => (
              <li
                key={name}
                className="rounded-2xl p-3.5 text-center bg-white/80 backdrop-blur-sm border border-[#ebd9e0] shadow-sm"
              >
                <div className="w-full aspect-square rounded-xl mx-auto mb-4 overflow-hidden">
                  <img
                    src={photo}
                    alt={`Foto ${name}`}
                    className="object-cover w-full h-full"
                  />
                </div>
                <h3 className="font-display font-semibold text-base md:text-lg text-[#2b1722]">
                  {name}
                </h3>
                <p className="text-xs mt-1 text-[#6c5260]">{role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
