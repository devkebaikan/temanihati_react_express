import { CalendarHeart, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { getLocalDateString } from '../../../lib/date';
import {
  KABAR_HATI_OPTIONS,
  fetchMonthlyRecap,
  getMoodMeta,
  type KabarHatiMood,
} from '../lightJourneyApi';
import { MoodIcon } from './MoodIcon';

interface MoodCalendarCardProps {
  initialMonth?: string;
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function shiftMonth(monthStr: string, delta: number): string {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(Date.UTC(y || 2026, (m || 1) - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(monthStr: string): string {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(y || 2026, (m || 1) - 1, 1);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function MoodCalendarCard({ initialMonth }: MoodCalendarCardProps) {
  const todayStr = getLocalDateString();
  const [month, setMonth] = useState(initialMonth ?? todayStr.slice(0, 7));

  const { data, isLoading } = useQuery({
    queryKey: ['light-journey', 'recap', month],
    queryFn: () => fetchMonthlyRecap(month),
  });

  const days = data?.days ?? [];

  // Leading empty cells for the 1st day of month (0 = Sunday)
  const leadingEmpty = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    return new Date(Date.UTC(y || 2026, (m || 1) - 1, 1)).getUTCDay();
  }, [month]);

  const moodCounts = useMemo(() => {
    const counts: Record<KabarHatiMood, number> = {
      HAPPY: 0,
      SAD: 0,
      ANXIOUS: 0,
      ANGRY: 0,
      TIRED: 0,
    };
    let totalRecorded = 0;
    for (const d of days) {
      if (d.mood && d.mood in counts) {
        counts[d.mood]++;
        totalRecorded++;
      }
    }
    return { counts, totalRecorded };
  }, [days]);

  return (
    <div className="rounded-3xl border border-[#ebd9e0] bg-white p-5 sm:p-6 shadow-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fdf4f7] border border-[#ebd9e0] text-[#be416a]">
            <CalendarHeart size={17} weight="fill" />
          </span>
          <div>
            <h3 className="font-display text-base sm:text-lg font-semibold text-[#2b1722] leading-tight">
              Kalender Mood Bulanan
            </h3>
            <p className="text-[11px] text-[#6c5260]">
              Rekap suasana hatimu selama satu bulan
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-[#ebd9e0] bg-[#faf6f4] p-1">
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, -1))}
            className="rounded-full p-1 text-[#6c5260] hover:bg-white hover:text-[#be416a]"
            aria-label="Bulan sebelumnya"
          >
            <CaretLeft size={14} weight="bold" />
          </button>
          <span className="px-2 text-xs font-semibold text-[#2b1722] min-w-[104px] text-center">
            {formatMonthLabel(month)}
          </span>
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonth(m, 1))}
            className="rounded-full p-1 text-[#6c5260] hover:bg-white hover:text-[#be416a]"
            aria-label="Bulan berikutnya"
          >
            <CaretRight size={14} weight="bold" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-[#faf6f4]" />
      ) : (
        <>
          {/* Calendar Grid */}
          <div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[#6c5260] mb-2">
              {WEEKDAYS.map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingEmpty }).map((_, i) => (
                <div key={`empty-${i}`} className="h-10 sm:h-11" />
              ))}

              {days.map((d) => {
                const dayNum = Number(d.date.slice(8, 10));
                const meta = getMoodMeta(d.mood);
                const isToday = d.date === todayStr;

                return (
                  <div
                    key={d.date}
                    title={
                      meta
                        ? `${d.date}: ${meta.label}`
                        : `${d.date}: Belum ada check-in`
                    }
                    className={`flex h-10 sm:h-11 flex-col items-center justify-center rounded-2xl border text-xs transition-all ${
                      meta
                        ? `${meta.pillBg} border-[#ebd9e0]`
                        : 'border-transparent bg-[#faf6f4]/70 text-[#6c5260]'
                    } ${isToday ? 'ring-2 ring-[#be416a] ring-offset-1' : ''}`}
                  >
                    {meta && d.mood ? (
                      <MoodIcon mood={d.mood} sizeClass="h-6 w-6 sm:h-7 sm:w-7" />
                    ) : (
                      <span className="text-[11px] font-medium tabular-nums">
                        {dayNum}
                      </span>
                    )}
                    {meta && (
                      <span className="text-[9px] font-semibold text-[#6c5260] leading-none mt-0.5 tabular-nums">
                        {dayNum}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Mood Recap Breakdown */}
          <div className="border-t border-[#ebd9e0]/70 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#2b1722]">
                Ringkasan Mood Bulan Ini
              </span>
              <span className="text-[#6c5260]">
                {moodCounts.totalRecorded} hari tercatat
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {KABAR_HATI_OPTIONS.map((opt) => {
                const count = moodCounts.counts[opt.id];
                const pct =
                  moodCounts.totalRecorded > 0
                    ? Math.round((count / moodCounts.totalRecorded) * 100)
                    : 0;
                return (
                  <div
                    key={opt.id}
                    className="rounded-2xl border border-[#ebd9e0]/80 bg-[#faf6f4] p-2 text-center"
                  >
                    <MoodIcon
                      mood={opt.id}
                      sizeClass="h-8 w-8"
                      className="border border-[#ebd9e0]"
                    />
                    <p className="mt-1 text-[10px] font-semibold text-[#2b1722] truncate">
                      {opt.label}
                    </p>
                    <p className="text-[10px] text-[#6c5260] tabular-nums">
                      {count}x ({pct}%)
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
