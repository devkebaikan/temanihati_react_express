import { Plus, Trash } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  deleteAdminAmalanApi,
  fetchAdminAmalans,
} from './adminApi';

export function AdminAmalansPage() {
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['admin', 'amalans'],
    queryFn: fetchAdminAmalans,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminAmalanApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'amalans'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Template Amalan Harian
          </h1>
          <p className="text-xs text-gray-500">
            Daftar amalan default yang muncul di halaman Teman Langkah member.
          </p>
        </div>
        <Link
          to="/temanimin/amalans/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
        >
          <Plus size={14} weight="bold" />
          Tambah Template
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Urutan</th>
                <th className="px-4 py-3">Nama Amalan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Tautan Fitur</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Memuat template amalan...
                  </td>
                </tr>
              ) : templates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Belum ada template amalan.
                  </td>
                </tr>
              ) : (
                templates.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-gray-500">
                      {t.sortOrder}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {t.title}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {t.targetLink || '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus template "${t.title}"?`)) {
                            deleteMutation.mutate(t.id);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash size={13} /> Hapus
                      </button>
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
