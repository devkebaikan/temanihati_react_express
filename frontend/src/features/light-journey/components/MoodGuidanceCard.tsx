import { BookOpenText, Quotes, Sparkle } from '@phosphor-icons/react';
import { getMoodMeta, type KabarHatiMood, type MoodQuote } from '../lightJourneyApi';
import { MoodIcon } from './MoodIcon';

interface MoodGuidanceCardProps {
  mood: KabarHatiMood | null | undefined;
  quote: MoodQuote | null | undefined;
}

export function MoodGuidanceCard({ mood, quote }: MoodGuidanceCardProps) {
  if (!mood || !quote) return null;

  const meta = getMoodMeta(mood);

  return (
    <div className="mt-5 rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-5 space-y-4 transition-all">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#be416a]">
        {meta ? (
          <MoodIcon
            mood={mood}
            sizeClass="h-6 w-6"
            className="border border-[#ebd9e0]"
          />
        ) : (
          <Sparkle size={14} weight="fill" />
        )}
        <span>
          Afirmasi &amp; Ayat Untukmu {meta ? `· ${meta.label}` : ''}
        </span>
      </div>

      <p className="text-sm sm:text-base leading-relaxed text-[#2b1722] font-medium">
        {quote.motivationText}
      </p>

      <div className="rounded-xl border border-[#ebd9e0]/80 bg-white p-4 space-y-2">
        <div className="flex items-start gap-2.5">
          <Quotes
            size={18}
            weight="fill"
            className="text-[#be416a]/70 shrink-0 mt-0.5"
          />
          <p className="text-sm italic leading-relaxed text-[#2b1722]">
            {quote.hadithText}
          </p>
        </div>
        <div className="flex items-center gap-1.5 pl-7 text-xs font-semibold text-[#6c5260]">
          <BookOpenText size={14} className="text-[#be416a]" />
          <span>{quote.hadithSource}</span>
        </div>
      </div>
    </div>
  );
}
