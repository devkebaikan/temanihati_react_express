import { useAuthStore } from '../stores/authStore';
import type { ApiResponse, AuthSessionData } from '../types/auth';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });

        if (!res.ok) {
          useAuthStore.getState().clearSession();
          return null;
        }

        const json = (await res.json()) as ApiResponse<AuthSessionData>;
        useAuthStore
          .getState()
          .setSession(json.data.user, json.data.accessToken);
        return json.data.accessToken;
      } catch {
        useAuthStore.getState().clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

export async function bootstrapAuthSession(): Promise<void> {
  await refreshAccessToken();
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retryOnAuthError = true,
): Promise<T> {
  const { accessToken } = useAuthStore.getState();

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && retryOnAuthError && !path.startsWith('/auth/')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, options, false);
    }
  }

  const json = await res.json().catch(() => ({
    success: false,
    message: 'Respons server tidak valid',
  }));

  if (!res.ok) {
    throw new ApiError(
      json.message || 'Terjadi kesalahan saat memproses permintaan',
      res.status,
    );
  }

  return json as T;
}

export async function uploadImageApi(file: File): Promise<string> {
  const { accessToken } = useAuthStore.getState();
  const formData = new FormData();
  formData.append('file', file);

  const headers = new Headers();
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers,
    body: formData,
    credentials: 'include',
  });

  const json = await res.json().catch(() => ({
    success: false,
    message: 'Gagal mengunggah gambar',
  }));

  if (!res.ok) {
    throw new ApiError(json.message || 'Gagal mengunggah gambar', res.status);
  }

  return (json as ApiResponse<{ url: string }>).data.url;
}
