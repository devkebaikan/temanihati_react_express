import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from '@phosphor-icons/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CATEGORY_LABELS, type AmalanCategory } from '../lightJourneyApi';

const addAmalanSchema = z.object({
  customTitle: z.string().trim().min(2, 'Minimal 2 karakter').max(80),
  category: z.enum([
    'SHALAT',
    'DZIKIR',
    'TILAWAH',
    'PUASA',
    'SEDEKAH',
    'HAFALAN',
  ]),
});

type AddAmalanValues = z.infer<typeof addAmalanSchema>;

interface AddAmalanModalProps {
  onClose: () => void;
  onSubmitAmalan: (values: {
    customTitle: string;
    category: AmalanCategory;
  }) => Promise<void>;
}

export function AddAmalanModal({
  onClose,
  onSubmitAmalan,
}: AddAmalanModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddAmalanValues>({
    resolver: zodResolver(addAmalanSchema),
    defaultValues: { category: 'TILAWAH' },
  });

  const onSubmit = async (values: AddAmalanValues) => {
    await onSubmitAmalan(values);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-4xl border border-rose-100 bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#2b1722]">
            Tambah Amalan Pribadi
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#6c5260] hover:bg-rose-50"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="customTitle"
              className="block text-sm font-medium text-[#2b1722]"
            >
              Nama Amalan
            </label>
            <input
              id="customTitle"
              type="text"
              placeholder="Misal: Membaca 1 halaman Al-Mulk"
              {...register('customTitle')}
              className="mt-1.5 w-full rounded-2xl border border-rose-200 bg-blush-50/40 px-4 py-2.5 text-sm focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            {errors.customTitle && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.customTitle.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-[#2b1722]"
            >
              Kategori
            </label>
            <select
              id="category"
              {...register('category')}
              className="mt-1.5 w-full rounded-2xl border border-rose-200 bg-blush-50/40 px-4 py-2.5 text-sm focus:border-rose-500 focus:bg-white focus:outline-none"
            >
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-[#6c5260] hover:bg-rose-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#be416a] hover:bg-[#982d50] transition-colors px-5 py-2 text-sm font-semibold text-white shadow-soft disabled:opacity-60"
            >
              <Plus size={16} />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
