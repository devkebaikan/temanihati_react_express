import { ArrowLeft, PencilSimple } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchAdminCourseById,
  fetchCourseEnrollmentsAdmin,
} from './adminApi';

export function AdminCourseParticipantsPage() {
  const { id } = useParams<{ id: string }>();
  const [search, setSearch] = useState('');

  const { data: course } = useQuery({
    queryKey: ['admin', 'course', id],
    queryFn: () => fetchAdminCourseById(id!),
    enabled: Boolean(id),
  });

  const { data: enrollments = [], isLoading } = useQuery({
    queryKey: ['admin', 'course', id, 'enrollments'],
    queryFn: () => fetchCourseEnrollmentsAdmin(id!),
    enabled: Boolean(id),
  });

  const q = search.trim().toLowerCase();
  const filtered = enrollments.filter((en) => {
    if (!q) return true;
    const name = (en.participantName || '').toLowerCase();
    const email = (en.participantEmail || en.user.email || '').toLowerCase();
    const wa = (en.participantWhatsapp || '').toLowerCase();
    const city = (en.participantCity || '').toLowerCase();
    return (
      name.includes(q) ||
      email.includes(q) ||
      wa.includes(q) ||
      city.includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/temanimin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={15} /> Kembali ke Manajemen Kelas
        </Link>

        {id && (
          <Link
            to={`/temanimin/courses/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <PencilSimple size={14} /> Edit Kelas
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Peserta Kelas{course ? `: ${course.title}` : ''}
          </h1>
          <p className="text-xs text-gray-500">
            Total {enrollments.length} peserta terdaftar pada kelas ini.
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, WA, atau kota..."
          className="w-full sm:w-64 rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Domisili &amp; Usia</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Memuat daftar peserta...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {enrollments.length === 0
                      ? 'Belum ada peserta terdaftar.'
                      : 'Tidak ada peserta yang cocok dengan pencarian.'}
                  </td>
                </tr>
              ) : (
                filtered.map((en) => (
                  <tr key={en.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {en.participantName || en.user.email}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {en.participantWhatsapp || '-'} ·{' '}
                      {en.participantEmail || en.user.email}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {en.participantCity || '-'}
                      {en.participantAge ? ` (${en.participantAge} th)` : ''}
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-[240px] truncate">
                      {en.notes || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          en.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {en.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
