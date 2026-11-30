import type { LastReadBookmark, SurahDetail, SurahSummary } from './quranTypes';

const EQURAN_BASE = 'https://equran.id/api/v2';
const BOOKMARK_KEY = 'temanihati_last_read_quran';

export async function fetchAllSurahs(): Promise<SurahSummary[]> {
  const res = await fetch(`${EQURAN_BASE}/surat`);
  if (!res.ok) {
    throw new Error('Gagal memuat daftar surah Al-Qur\'an');
  }
  const json = (await res.json()) as { data: SurahSummary[] };
  return json.data;
}

export async function fetchSurahDetail(
  surahNumber: number,
): Promise<SurahDetail> {
  const res = await fetch(`${EQURAN_BASE}/surat/${surahNumber}`);
  if (!res.ok) {
    throw new Error(`Gagal memuat Surah ke-${surahNumber}`);
  }
  const json = (await res.json()) as { data: SurahDetail };
  return json.data;
}

export function getLastReadBookmark(): LastReadBookmark | null {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastReadBookmark;
  } catch {
    return null;
  }
}

export function saveLastReadBookmark(bookmark: LastReadBookmark): void {
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmark));
  } catch {
    // Ignore storage quota errors
  }
}
