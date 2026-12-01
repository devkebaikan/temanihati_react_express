import {
  Article,
  ArrowRight,
  GraduationCap,
  Ticket,
  Users,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchAdminStats } from './adminApi';

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: fetchAdminStats,
  });

  if (isLoading || !data) {
    return (
      <div className="card text-sm text-[#6c5260]">
        Memuat ringkasan admin...
      </div>
    );
  }

  const { kpis, recentPendingArticles } = data;

  const cards = [
    {
      label: 'Total Member',
      value: kpis.totalMembers,
      sub: 'Akun aktif',
      icon: Users,
    },
    {
      label: 'Menunggu Tinjauan',
      value: kpis.pendingArticles,
      sub: `${kpis.publishedArticles} artikel terbit`,
      icon: Article,
    },
    {
      label: 'Kelas & Pendaftar',
      value: kpis.totalCourses,
      sub: `${kpis.totalEnrollments} total enrollment`,
      icon: GraduationCap,
    },
    {
      label: 'Tiket Event Lunas',
      value: kpis.paidTickets,
      sub: `${kpis.pendingTickets} menunggu bayar · ${kpis.totalEvents} event`,
      icon: Ticket,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <span className="section-label !mb-1">TemaniMin Overview</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
          Ringkasan Ekosistem Temani Hati
        </h1>
        <p className="mt-1 text-sm text-[#6c5260]">
          Pantau pertumbuhan member, antrean moderasi artikel komunitas, kelas,
          dan pendaftaran kegiatan.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6c5260]">
                  {c.label}
                </span>
                <span className="feature-icon !w-9 !h-9 !rounded-xl">
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-[#2b1722]">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[#6c5260]">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Pending Articles Queue */}
      <section className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Antrean Review Artikel ({kpis.pendingArticles})
          </h2>
          <Link
            to="/temanimin/articles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#be416a] hover:underline"
          >
            <span>Buka Moderasi</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {recentPendingArticles.length === 0 ? (
          <p className="text-sm text-[#6c5260]">
            Tidak ada artikel yang menunggu tinjauan saat ini.
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentPendingArticles.map((art) => (
              <Link
                key={art.id}
                to="/temanimin/articles"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] px-4 py-3 hover:border-[#be416a]/40 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#2b1722]">
                    {art.title}
                  </p>
                  <p className="text-xs text-[#6c5260]">
                    Oleh {art.author.profile?.fullName ?? art.author.email}
                  </p>
                </div>
                <span className="tag text-[11px]">Perlu Review</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
