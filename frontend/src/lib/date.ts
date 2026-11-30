export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getHijriDateInfo(dateStr: string): {
  formatted: string;
  dayNumber: number;
  isAyyamulBidh: boolean;
} {
  const date = new Date(`${dateStr}T12:00:00`);
  try {
    const formatted = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);

    const dayPart = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
    }).format(date);

    const dayNumber = Number.parseInt(dayPart, 10) || 1;
    const isAyyamulBidh = dayNumber >= 13 && dayNumber <= 15;

    return { formatted, dayNumber, isAyyamulBidh };
  } catch {
    return { formatted: dateStr, dayNumber: 1, isAyyamulBidh: false };
  }
}

export function formatIndonesianDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getLast7Days(anchorDateStr: string): Array<{
  date: string;
  shortDay: string;
  dayNum: string;
}> {
  const anchor = new Date(`${anchorDateStr}T12:00:00`);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() - i);
    days.push({
      date: getLocalDateString(d),
      shortDay: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(d),
      dayNum: String(d.getDate()),
    });
  }
  return days;
}
