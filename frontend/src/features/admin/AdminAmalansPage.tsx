import { Plus, Sparkle, Trash } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { CATEGORY_LABELS, type AmalanCategory } from '../light-journey/lightJourneyApi';
import {
  createAdminAmalanApi,
  deleteAdminAmalanApi,
  fetchAdminAmalans,
} from './adminApi';

export function AdminAmalansPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AmalanCategory>('SHALAT');
  const [targetLink, setTargetLink] = useState('');
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['admin', 'amalans'],
    queryFn: fetchAdminAmalans,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminAmalanApi({
        title: title.trim(),
        category,
        targetLink: targetLink.trim() || null,
        isDefault: true,
        sortOrder: templates.length + 1,
      }),
    onSuccess: () => {
      setTitle('');
      setTargetLink('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'amalans'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminAmalanApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'amalans'] });
    },
  });

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <span className="section-label !mb-1">Teman Langkah Config</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
          Template Amalan Bawaan
        </h1>
        <p className="mt-1 text-sm text-[#6c5260]">
          Atur daftar amalan default yang ditawarkan kepada member baru saat
          memilih &ldquo;Pakai Amalan Bawaan&rdquo;.
        </p>
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim().length >= 2) createMutation.mutate();
        }}
        className="card grid grid-cols-1 gap-3 sm:grid-cols-12 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-medium mb-1">Nama Amalan *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Misal: Shalat Tahajud"
            className="input-field"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="block text-xs font-medium mb-1">Kategori</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AmalanCategory)}
            className="input-field"
          >
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium mb-1">Link Pintasan</label>
          <input
            type="text"
            value={targetLink}
            onChange={(e) => setTargetLink(e.target.value)}
            placeholder="/quran"
            className="input-field"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="btn-primary w-full text-xs py-2.5"
          >
            <Plus size={15} />
            <span>Tambah</span>
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat template...</div>
      ) : (
        <div className="card space-y-2.5">
          {templates.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <Sparkle size={16} weight="fill" className="text-[#be416a]" />
                <div>
                  <p className="text-sm font-semibold text-[#2b1722]">
                    {t.title}
                  </p>
                  <p className="text-xs text-[#6c5260]">
                    {CATEGORY_LABELS[t.category]}
                    {t.targetLink ? ` · Pintasan: ${t.targetLink}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(t.id)}
                className="rounded-full p-2 text-[#982d50] hover:bg-white"
                aria-label={`Hapus ${t.title}`}
              >
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
