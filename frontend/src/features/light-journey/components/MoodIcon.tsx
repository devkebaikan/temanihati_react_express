import { getMoodMeta, type KabarHatiMood } from '../lightJourneyApi';

interface MoodIconProps {
  mood: KabarHatiMood;
  sizeClass?: string;
  className?: string;
}

export function MoodIcon({
  mood,
  sizeClass = 'h-12 w-12',
  className = '',
}: MoodIconProps) {
  const meta = getMoodMeta(mood);
  if (!meta) return null;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ${sizeClass} ${className}`}
    >
      <img
        src={meta.iconUrl}
        alt={meta.label}
        loading="lazy"
        className="h-full w-full scale-[1.08] object-contain"
      />
    </span>
  );
}
