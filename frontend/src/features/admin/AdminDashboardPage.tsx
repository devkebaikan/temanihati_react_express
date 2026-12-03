import {
  Article,
  ArrowRight,
  CalendarBlank,
  CurrencyCircleDollar,
  GraduationCap,
  Receipt,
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
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
        Memuat ringkasan admin...
      </div>
    );
  }

  const {
    kpis,
    monthlyChart,
    recentInvoices,
    upcomingEvents,
    recentPendingArticles,
  } = data;

  const cards = [
    {
      label: 'Total Member',
      value: kpis.totalMembers.toLocaleString('id-ID'),
      sub: 'Akun terdaftar',
      icon: Users,
    },
    {
      label: 'Total Pemasukan',
      value: `Rp ${kpis.totalRevenueIdr.toLocaleString('id-ID')}`,
      sub: `${kpis.waitingVerificationInvoices} menunggu verifikasi`,
      icon: CurrencyCircleDollar,
    },
    {
      label: 'Kelas & Pendaftar',
      value: kpis.totalCourses,
      sub: `${kpis.totalEnrollments} peserta aktif`,
      icon: GraduationCap,
    },
    {
      label: 'Event & Tiket Lunas',
      value: kpis.paidTickets,
      sub: `${kpis.pendingTickets} pending · ${kpis.totalEvents} event`,
      icon: Ticket,
    },
    {
      label: 'Invoice Pending',
      value: kpis.pendingInvoices + kpis.waitingVerificationInvoices,
      sub: `${kpis.waitingVerificationInvoices} sudah upload bukti`,
      icon: Receipt,
    },
    {
      label: 'Moderasi Artikel',
      value: kpis.pendingArticles,
      sub: `${kpis.publishedArticles} artikel terbit`,
      icon: Article,
    },
  ];

  const maxActivity = Math.max(
    1,
    ...monthlyChart.map((m) => Math.max(m.enrollments, m.tickets)),
  );
  const maxRevenue = Math.max(1, ...monthlyChart.map((m) => m.revenueIdr));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Dashboard Ringkasan
          </p>
          <h1 className="text-2xl font-bold text-gray-900">
            Ringkasan Ekosistem Temani Hati
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Pantau statistik member, transaksi, kuota kegiatan, dan antrean
            moderasi dalam satu layar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/temanimin/invoices"
            className="rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            Verifikasi Invoice ({kpis.waitingVerificationInvoices})
          </Link>
          <Link
            to="/temanimin/home-modal"
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Atur Modal Beranda
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">
                  {c.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900">{c.value}</p>
              <p className="mt-1 text-xs text-gray-500">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Tren Pendaftaran (6 Bulan Terakhir)
              </h2>
              <p className="text-xs text-gray-500">
                Perbandingan pendaftar kelas vs tiket event lunas
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-600" /> Kelas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> Event
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 pt-2 items-end h-44 border-b border-gray-100 pb-2">
            {monthlyChart.map((m) => (
              <div
                key={m.key}
                className="flex flex-col items-center justify-end gap-1.5 h-full"
              >
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div
                    className="w-3.5 rounded-t bg-rose-600 transition-all"
                    style={{
                      height: `${Math.max(6, Math.round((m.enrollments / maxActivity) * 100))}%`,
                    }}
                    title={`Kelas: ${m.enrollments}`}
                  />
                  <div
                    className="w-3.5 rounded-t bg-amber-500 transition-all"
                    style={{
                      height: `${Math.max(6, Math.round((m.tickets / maxActivity) * 100))}%`,
                    }}
                    title={`Event: ${m.tickets}`}
                  />
                </div>
                <span className="text-[11px] font-medium text-gray-500">
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Tren Pemasukan Lunas (6 Bulan Terakhir)
            </h2>
            <p className="text-xs text-gray-500">
              Total nominal invoice berstatus Lunas per bulan
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {monthlyChart.map((m) => (
              <div key={m.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-700">{m.label}</span>
                  <span className="font-mono text-gray-900">
                    Rp {m.revenueIdr.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{
                      width: `${Math.max(m.revenueIdr > 0 ? 4 : 0, Math.round((m.revenueIdr / maxRevenue) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Summary Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Invoices Table */}
        <section className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h2 className="text-base font-semibold text-gray-900">
              Invoice Terbaru
            </h2>
            <Link
              to="/temanimin/invoices"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
            >
              Semua Invoice <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Peserta</th>
                  <th className="px-4 py-2.5">Nominal</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentInvoices.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      Belum ada invoice.
                    </td>
                  </tr>
                ) : (
                  recentInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-mono font-semibold text-gray-900">
                        {inv.invoiceCode}
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-gray-900">
                          {inv.participantName}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate max-w-[160px]">
                          {inv.itemTitle}
                        </p>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        Rp {inv.amountIdr.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Upcoming Events Table */}
        <section className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h2 className="text-base font-semibold text-gray-900">
              Event Terdekat & Kuota
            </h2>
            <Link
              to="/temanimin/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
            >
              Kelola Event <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Event</th>
                  <th className="px-4 py-2.5">Tanggal</th>
                  <th className="px-4 py-2.5">Terisi</th>
                  <th className="px-4 py-2.5">Sisa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {upcomingEvents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      Belum ada event mendatang.
                    </td>
                  </tr>
                ) : (
                  upcomingEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        {ev.title}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <CalendarBlank size={13} />
                          {new Date(ev.startDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">
                        {ev.booked} / {ev.maxQuota}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-emerald-700">
                        {ev.remainingQuota}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Pending Articles Table */}
      <section className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            Antrean Moderasi Artikel ({recentPendingArticles.length})
          </h2>
          <Link
            to="/temanimin/articles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
          >
            Buka Tabel Artikel <ArrowRight size={13} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Judul Artikel</th>
                <th className="px-4 py-2.5">Penulis</th>
                <th className="px-4 py-2.5">Diperbarui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentPendingArticles.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-gray-500"
                  >
                    Tidak ada artikel yang menunggu tinjauan.
                  </td>
                </tr>
              ) : (
                recentPendingArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-900">
                      {art.title}
                    </td>
                    <td className="px-4 py-2.5 text-gray-600">
                      {art.author.profile?.fullName || art.author.email}
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">
                      {new Date(art.updatedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
