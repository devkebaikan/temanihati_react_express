import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export interface AyahRef {
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
}

export type TadabburVisibility = 'PRIVATE' | 'PUBLIC';
export type TadabburStatus = 'DRAFT' | 'PUBLISHED';

export interface TadabburEntry {
  id: string;
  userId: string;
  ayahRefs: AyahRef[];
  content: string;
  whatToCarry: string | null;
  visibility: TadabburVisibility;
  status: TadabburStatus;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    profile: {
      fullName: string;
      username: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

export interface SaveTadabburPayload {
  ayahRefs: AyahRef[];
  content: string;
  whatToCarry?: string | null;
  visibility: TadabburVisibility;
  status: TadabburStatus;
  localDate?: string;
}

export async function fetchMyTadabbur(): Promise<TadabburEntry[]> {
  const res = await apiFetch<ApiResponse<{ entries: TadabburEntry[] }>>(
    '/tadabbur/mine',
  );
  return res.data.entries;
}

export async function fetchPublicTadabbur(): Promise<TadabburEntry[]> {
  const res = await apiFetch<ApiResponse<{ entries: TadabburEntry[] }>>(
    '/tadabbur/public',
  );
  return res.data.entries;
}

export async function createTadabburApi(payload: SaveTadabburPayload) {
  return apiFetch<ApiResponse<{ entry: TadabburEntry; starAwarded: boolean }>>(
    '/tadabbur',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateTadabburApi(
  id: string,
  payload: Partial<SaveTadabburPayload>,
) {
  return apiFetch<ApiResponse<{ entry: TadabburEntry; starAwarded: boolean }>>(
    `/tadabbur/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteTadabburApi(id: string) {
  return apiFetch(`/tadabbur/${id}`, { method: 'DELETE' });
}
