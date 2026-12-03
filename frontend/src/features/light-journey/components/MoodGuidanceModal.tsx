import { BookOpenText, Quotes, Sparkle, X } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { getMoodMeta, type KabarHatiMood, type MoodQuote } from '../lightJourneyApi';
import { MoodIcon } from './MoodIcon';

interface MoodGuidanceModalProps {
  open: boolean;
  onClose: () => void;
  mood: KabarHatiMood | null | undefined;
  quote: MoodQuote | null | undefined;
}

export function MoodGuidanceModal({
  open,
  onClose,
  mood,
  quote,
}: MoodGuidanceModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !mood || !quote) return null;

  const meta = getMoodMeta(mood);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Afirmasi dan Ayat Hari Ini"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2b1722]/45 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#ebd9e0] bg-white p-5 pb-7 sm:p-6 shadow-2xl space-y-5 animate-sheet-up sm:animate-modal-in"
      >
        {/* Mobile drag handle */}
        <div className="mx-auto h-1.5 w-12 rounded-full bg-[#ebd9e0] sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {meta && (
              <MoodIcon
                mood={mood}
                sizeClass="h-12 w-12"
                className="border border-[#ebd9e0] shadow-sm"
              />
            )}
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#be416a]">
                <Sparkle size={13} weight="fill" />
                <span>Afirmasi &amp; Ayat</span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#2b1722]">
                Untuk Hatimu yang {meta?.label ?? 'Hari Ini'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#ebd9e0] p-1.5 text-[#6c5260] hover:bg-[#faf6f4] hover:text-[#2b1722]"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Afirmasi */}
        <div className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6c5260] mb-1.5">
            Afirmasi Diri
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-[#2b1722] font-medium">
            {quote.motivationText}
          </p>
        </div>

        {/* Ayat / Hadits */}
        <div className="rounded-2xl border border-[#ebd9e0] bg-[#fdf7f9] p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <Quotes
              size={20}
              weight="fill"
              className="text-[#be416a]/75 shrink-0 mt-0.5"
            />
            <p className="text-sm sm:text-base italic leading-relaxed text-[#2b1722]">
              {quote.hadithText}
            </p>
          </div>
          <div className="flex items-center gap-1.5 pl-7 text-xs font-semibold text-[#982d50]">
            <BookOpenText size={14} />
            <span>{quote.hadithSource}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-primary w-full justify-center py-3 text-sm"
        >
          Terima Kasih, Hati Lebih Tenang
        </button>
      </div>
    </div>
  );
}
