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
  | 'FAR'
  | 'SCATTERED'
  | 'PRESENT'
  | 'DEEPLY_PRESENT';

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

export const KABAR_HATI_OPTIONS: Array<{
  id: KabarHatiMood;
  label: string;
}> = [
  { id: 'FAR', label: 'Terasa Jauh' },
  { id: 'SCATTERED', label: 'Terpecah' },
  { id: 'PRESENT', label: 'Hadir' },
  { id: 'DEEPLY_PRESENT', label: 'Sangat Hadir' },
];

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

export async function setKabarHatiApi(date: string, mood: KabarHatiMood) {
  return apiFetch<ApiResponse<{ log: unknown; quote: MoodQuote | null }>>(
    '/light-journey/kabar-hati',
    {
      method: 'POST',
      body: JSON.stringify({ date, mood }),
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
