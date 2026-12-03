import { ArrowLeft } from '@phosphor-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createAdminAmalanApi } from './adminApi';

type AmalanCategory = 'SHALAT' | 'DZIKIR' | 'TILAWAH' | 'PUASA' | 'SEDEKAH' | 'HAFALAN';

export function AdminAmalanFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AmalanCategory>('SHALAT');
  const [targetLink, setTargetLink] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminAmalanApi({
        title,
        category,
        targetLink: targetLink.trim() || null,
        isDefault: true,
        sortOrder: Number(sortOrder) || 1,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'amalans'] });
      navigate('/temanimin/amalans');
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        to="/temanimin/amalans"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={15} /> Kembali ke Tabel Template Amalan
      </Link>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate();
        }}
        className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
      >
        <h1 className="text-xl font-bold text-gray-900">
          Tambah Template Amalan Baru
        </h1>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Judul Amalan
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Contoh: Shalat Dhuha 2 Rakaat"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AmalanCategory)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="SHALAT">SHALAT</option>
              <option value="DZIKIR">DZIKIR</option>
              <option value="TILAWAH">TILAWAH</option>
              <option value="PUASA">PUASA</option>
              <option value="SEDEKAH">SEDEKAH</option>
              <option value="HAFALAN">HAFALAN</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Urutan
            </label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Tautan Fitur (Opsional)
          </label>
          <input
            type="text"
            value={targetLink}
            onChange={(e) => setTargetLink(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="/quran atau /doa"
          />
        </div>

        {errorMsg && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            {createMutation.isPending ? 'Menyimpan...' : 'Simpan Template'}
          </button>
        </div>
      </form>
    </div>
  );
}
