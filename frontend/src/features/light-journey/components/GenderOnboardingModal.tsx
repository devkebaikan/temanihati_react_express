import { Sparkle } from '@phosphor-icons/react';
import { useState } from 'react';

interface GenderOnboardingModalProps {
  onSelect: (gender: 'FEMALE' | 'MALE') => Promise<void>;
}

export function GenderOnboardingModal({ onSelect }: GenderOnboardingModalProps) {
  const [selected, setSelected] = useState<'FEMALE' | 'MALE' | null>(null);
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await onSelect(selected);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gender-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-4xl border border-rose-100 bg-white p-6 shadow-soft sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blush-50 text-rose-600">
          <Sparkle size={22} weight="fill" />
        </span>

        <h2
          id="gender-modal-title"
          className="mt-4 font-display text-2xl font-semibold text-[#2b1722]"
        >
          Boleh kenalan sebentar?
        </h2>
        <p className="mt-2 text-sm text-[#6c5260]">
          Informasi ini membantu Light Journey menyesuaikan aturan ibadah harianmu,
          termasuk mode jeda otomatis saat haid/nifas.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSelected('FEMALE')}
            className={`rounded-2xl border p-4 text-left transition-all ${
              selected === 'FEMALE'
                ? 'border-rose-500 bg-rose-50 text-rose-900 shadow-card'
                : 'border-rose-100 bg-blush-50/40 text-[#2b1722] hover:border-rose-200'
            }`}
          >
            <p className="text-sm font-semibold">Aku perempuan</p>
            <p className="mt-0.5 text-xs text-[#6c5260]">
              Aktifkan dukungan mode haid/nifas
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelected('MALE')}
            className={`rounded-2xl border p-4 text-left transition-all ${
              selected === 'MALE'
                ? 'border-rose-500 bg-rose-50 text-rose-900 shadow-card'
                : 'border-rose-100 bg-blush-50/40 text-[#2b1722] hover:border-rose-200'
            }`}
          >
            <p className="text-sm font-semibold">Aku laki-laki</p>
            <p className="mt-0.5 text-xs text-[#6c5260]">
              Fokus pelacakan amalan harian
            </p>
          </button>
        </div>

        <button
          type="button"
          disabled={!selected || saving}
          onClick={handleConfirm}
          className="mt-6 w-full rounded-full bg-cta-gradient px-5 py-3 text-sm font-semibold text-white shadow-soft hover:opacity-95 disabled:opacity-50 transition-opacity"
        >
          {saving ? 'Menyimpan...' : 'Lanjut'}
        </button>
      </div>
    </div>
  );
}
