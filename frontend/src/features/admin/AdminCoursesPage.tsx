import { PencilSimple, Plus, Trash, Users } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteAdminCourseApi, fetchAdminCourses } from './adminApi';

export function AdminCoursesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['admin', 'courses'],
    queryFn: fetchAdminCourses,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminCourseApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const filtered = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Kelas</h1>
          <p className="text-xs text-gray-500">
            Kelola daftar kelas, materi Video/PDF, dan peserta terdaftar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul kelas..."
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
          />
          <Link
            to="/temanimin/courses/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            <Plus size={14} weight="bold" />
            Buat Kelas
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Judul Kelas</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Materi</th>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Memuat data kelas...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Belum ada kelas.
                  </td>
                </tr>
              ) : (
                filtered.map((course) => (
                  <tr key={course.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">
                        {course.title}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        /{course.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {course.priceIdr === 0
                        ? 'Gratis'
                        : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {course.lessons.length} materi
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {course._count.enrollments} peserta
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          course.isPublished
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/temanimin/courses/${course.id}/participants`}
                          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <Users size={13} /> Peserta
                        </Link>
                        <Link
                          to={`/temanimin/courses/${course.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <PencilSimple size={13} /> Kelola
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Hapus kelas "${course.title}"?`,
                              )
                            ) {
                              deleteMutation.mutate(course.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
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
