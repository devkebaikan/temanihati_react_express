import { useQuery } from '@tanstack/react-query';
import { getHijriDateInfo } from '../../../lib/date';
import { fetchMonthlyRecap, getMoodMeta } from '../lightJourneyApi';
import { MoodCalendarCard } from './MoodCalendarCard';
import { MoodIcon } from './MoodIcon';

interface MonthlyRecapPanelProps {
  month: string;
}

export function MonthlyRecapPanel({ month }: MonthlyRecapPanelProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['light-journey', 'recap', month],
    queryFn: () => fetchMonthlyRecap(month),
  });

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-rose-100 bg-white p-6 text-sm text-[#6c5260]">
        Memuat rekap bulanan...
      </div>
    );
  }

  const days = data?.days ?? [];

  return (
    <div className="space-y-6">
      <MoodCalendarCard initialMonth={month} />

      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Rekap Bulanan ({month})
          </h2>
          <p className="text-xs text-[#6c5260]">
            Pantau konsistensi harian, penanda Ayyamul Bidh (13–15 H), dan mode haid.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#6c5260]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Lengkap
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-cream-400" /> Ayyamul Bidh
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-mauve-400" /> Mode Haid
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7">
        {days.map((d) => {
          const dayNum = d.date.slice(8, 10);
          const hijri = getHijriDateInfo(d.date);
          const isFull = d.totalCount > 0 && d.completedCount >= d.totalCount;
          const moodMeta = getMoodMeta(d.mood);

          return (
            <div
              key={d.date}
              className={`rounded-2xl border p-2.5 text-center transition-colors ${
                d.isHaid
                  ? 'border-mauve-200 bg-mauve-50'
                  : isFull
                    ? 'border-rose-300 bg-rose-50'
                    : 'border-rose-100 bg-blush-50/30'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-[#6c5260]">
                <span>{dayNum}</span>
                <span className="flex items-center gap-1">
                  {moodMeta && d.mood && (
                    <span title={moodMeta.label}>
                      <MoodIcon mood={d.mood} sizeClass="h-4 w-4" />
                    </span>
                  )}
                  {hijri.isAyyamulBidh && (
                    <span
                      title={`Ayyamul Bidh (${hijri.dayNumber} H)`}
                      className="h-2 w-2 rounded-full bg-cream-500"
                    />
                  )}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#2b1722]">
                {d.isHaid ? 'Jeda' : `${d.completedCount}/${d.totalCount}`}
              </p>
              <p className="text-[10px] text-[#6c5260]">{hijri.dayNumber} H</p>
            </div>
          );
        })}
      </div>
    </div>
    </div>
  );
}
