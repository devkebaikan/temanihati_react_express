import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export interface EquranDoaItem {
  id: number;
  grup: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  tag?: string[];
}

export interface PaginatedDoaResponse {
  items: EquranDoaItem[];
  groups: string[];
  totalAll: number;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchPaginatedDoa(params: {
  page: number;
  limit?: number;
  q?: string;
  grup?: string;
}): Promise<PaginatedDoaResponse> {
  const qs = new URLSearchParams();
  qs.set('page', String(params.page));
  qs.set('limit', String(params.limit ?? 12));
  if (params.q && params.q.trim()) {
    qs.set('q', params.q.trim());
  }
  if (params.grup && params.grup !== 'ALL') {
    qs.set('grup', params.grup);
  }

  const res = await apiFetch<ApiResponse<PaginatedDoaResponse>>(
    `/doa?${qs.toString()}`,
  );
  return res.data;
}
