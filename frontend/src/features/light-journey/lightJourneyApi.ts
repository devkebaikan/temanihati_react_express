import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export type AmalanCategory =
  | 'SHALAT'
  | 'DZIKIR'
  | 'TILAWAH'
  | 'PUASA'
  | 'SEDEKAH'
  | 'HAFALAN';

export type KabarHatiMood =
  | 'HAPPY'
  | 'SAD'
  | 'ANXIOUS'
  | 'ANGRY'
  | 'TIRED';

export interface AmalanItem {
  id: string;
  customTitle: string;
  category: AmalanCategory;
  targetLink: string | null;
  sortOrder: number;
  isCompleted: boolean;
  isExempted: boolean;
}

export interface MoodQuote {
  id: string;
  mood: KabarHatiMood;
  motivationText: string;
  hadithText: string;
  hadithSource: string;
}

export interface DayOverview {
  date: string;
  gender: 'MALE' | 'FEMALE' | null;
  hasConfiguredAmalans: boolean;
  isHaidActive: boolean;
  kabarHati: KabarHatiMood | null;
  kabarHatiQuote: MoodQuote | null;
  streak: number;
  summary: {
    completedCount: number;
    totalRequired: number;
  };
  items: AmalanItem[];
}

export interface MonthlyRecapDay {
  date: string;
  completedCount: number;
  totalCount: number;
  mood: KabarHatiMood | null;
  isHaid: boolean;
}

export interface MonthlyRecap {
  month: string;
  days: MonthlyRecapDay[];
}

export interface TaakhiGroup {
  id: string;
  name: string;
  inviteCode: string;
  members: Array<{
    userId: string;
    fullName: string;
    completedCount: number;
    totalCount: number;
  }>;
}

export const CATEGORY_LABELS: Record<AmalanCategory, string> = {
  SHALAT: 'Shalat',
  DZIKIR: 'Dzikir',
  TILAWAH: 'Tilawah',
  PUASA: 'Puasa',
  SEDEKAH: 'Sedekah',
  HAFALAN: 'Hafalan',
};

export interface MoodOptionMeta {
  id: KabarHatiMood;
  label: string;
  emoji: string;
  iconUrl: string;
  pillBg: string;
  activeClass: string;
  barColor: string;
}

export const KABAR_HATI_OPTIONS: MoodOptionMeta[] = [
  {
    id: 'HAPPY',
    label: 'Senang',
    emoji: '😊',
    iconUrl: '/image/moods/happy.jpg',
    pillBg: 'bg-amber-50',
    activeClass: 'border-amber-400 bg-amber-50 text-amber-900 shadow-sm',
    barColor: 'bg-amber-400',
  },
  {
    id: 'SAD',
    label: 'Sedih',
    emoji: '😢',
    iconUrl: '/image/moods/sad.jpg',
    pillBg: 'bg-sky-50',
    activeClass: 'border-sky-400 bg-sky-50 text-sky-900 shadow-sm',
    barColor: 'bg-sky-400',
  },
  {
    id: 'ANXIOUS',
    label: 'Cemas',
    emoji: '😰',
    iconUrl: '/image/moods/anxious.svg',
    pillBg: 'bg-purple-50',
    activeClass: 'border-purple-400 bg-purple-50 text-purple-900 shadow-sm',
    barColor: 'bg-purple-400',
  },
  {
    id: 'ANGRY',
    label: 'Marah',
    emoji: '😠',
    iconUrl: '/image/moods/angry.svg',
    pillBg: 'bg-rose-50',
    activeClass: 'border-rose-400 bg-rose-50 text-rose-900 shadow-sm',
    barColor: 'bg-rose-400',
  },
  {
    id: 'TIRED',
    label: 'Lelah',
    emoji: '😴',
    iconUrl: '/image/moods/tired.svg',
    pillBg: 'bg-stone-100',
    activeClass: 'border-stone-400 bg-stone-100 text-stone-800 shadow-sm',
    barColor: 'bg-stone-400',
  },
];

export function getMoodMeta(mood: KabarHatiMood | null | undefined): MoodOptionMeta | null {
  if (!mood) return null;
  return KABAR_HATI_OPTIONS.find((m) => m.id === mood) ?? null;
}

export async function fetchDayOverview(date: string): Promise<DayOverview> {
  const res = await apiFetch<ApiResponse<DayOverview>>(
    `/light-journey/day?date=${date}`,
  );
  return res.data;
}

export async function updateGenderApi(gender: 'MALE' | 'FEMALE') {
  return apiFetch<ApiResponse<{ profile: { gender: 'MALE' | 'FEMALE' } }>>(
    '/light-journey/gender',
    {
      method: 'PATCH',
      body: JSON.stringify({ gender }),
    },
  );
}

export async function applyDefaultAmalansApi() {
  return apiFetch('/light-journey/defaults', { method: 'POST' });
}

export async function toggleAmalanApi(payload: {
  userAmalanId: string;
  date: string;
  hijriDate: string;
}) {
  return apiFetch<ApiResponse<{ isCompleted: boolean }>>(
    '/light-journey/toggle',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function createAmalanApi(payload: {
  customTitle: string;
  category: AmalanCategory;
  targetLink?: string;
}) {
  return apiFetch('/light-journey/amalans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteAmalanApi(id: string) {
  return apiFetch(`/light-journey/amalans/${id}`, { method: 'DELETE' });
}

export async function startHaidApi(date: string) {
  return apiFetch('/light-journey/haid/start', {
    method: 'POST',
    body: JSON.stringify({ date }),
  });
}

export async function endHaidApi(date: string) {
  return apiFetch('/light-journey/haid/end', {
    method: 'POST',
    body: JSON.stringify({ date }),
  });
}

export async function setKabarHatiApi(
  date: string,
  mood: KabarHatiMood,
  source: 'dashboard' | 'light-journey' = 'dashboard',
) {
  return apiFetch<ApiResponse<{ log: unknown; quote: MoodQuote | null }>>(
    '/light-journey/kabar-hati',
    {
      method: 'POST',
      body: JSON.stringify({ date, mood, source }),
    },
  );
}

export async function fetchMonthlyRecap(month: string): Promise<MonthlyRecap> {
  const res = await apiFetch<ApiResponse<MonthlyRecap>>(
    `/light-journey/recap?month=${month}`,
  );
  return res.data;
}

export async function fetchTaakhiGroups(date: string): Promise<TaakhiGroup[]> {
  const res = await apiFetch<ApiResponse<{ groups: TaakhiGroup[] }>>(
    `/light-journey/taakhi?date=${date}`,
  );
  return res.data.groups;
}

export async function createTaakhiGroupApi(name: string) {
  return apiFetch('/light-journey/taakhi/groups', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export async function joinTaakhiGroupApi(inviteCode: string) {
  return apiFetch('/light-journey/taakhi/join', {
    method: 'POST',
    body: JSON.stringify({ inviteCode }),
  });
}
