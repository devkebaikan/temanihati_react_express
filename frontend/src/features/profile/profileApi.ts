import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export interface SocialLinks {
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  website?: string;
}

export interface FullProfileData {
  id: string;
  email: string;
  role: 'MEMBER' | 'ADMIN';
  isVerified: boolean;
  hasPassword: boolean;
  profile: {
    fullName: string;
    username: string | null;
    gender: 'MALE' | 'FEMALE' | null;
    avatarUrl: string | null;
    whatsapp: string | null;
    birthDate: string | null;
    originCity: string | null;
    currentCity: string | null;
    bio: string | null;
    isPublicAuthor: boolean;
    authorSlug: string | null;
    socialLinks: SocialLinks | null;
    pwaStartPage: 'LAST_OPENED' | 'DASHBOARD' | 'LIGHT_JOURNEY';
  } | null;
  settings: {
    prayerCityId: string;
    prayerCityName: string;
    dailyLessonGoal: number;
    emailCourseUpdates: boolean;
    emailNewMaterials: boolean;
    emailTransactions: boolean;
    emailWeeklySummary: boolean;
    emailPromos: boolean;
  } | null;
}

export async function fetchProfileData(): Promise<FullProfileData> {
  const res = await apiFetch<ApiResponse<FullProfileData>>('/profile');
  return res.data;
}

export async function updateProfileApi(payload: {
  fullName: string;
  username?: string | null;
  whatsapp?: string | null;
  gender?: 'MALE' | 'FEMALE' | null;
  birthDate?: string | null;
  originCity?: string | null;
  currentCity?: string | null;
  bio?: string | null;
  isPublicAuthor?: boolean;
  authorSlug?: string | null;
  socialLinks?: SocialLinks;
  pwaStartPage?: 'LAST_OPENED' | 'DASHBOARD' | 'LIGHT_JOURNEY';
}) {
  return apiFetch<ApiResponse<{ profile: FullProfileData['profile'] }>>(
    '/profile',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateSettingsApi(payload: {
  dailyLessonGoal?: number;
  emailCourseUpdates?: boolean;
  emailNewMaterials?: boolean;
  emailTransactions?: boolean;
  emailWeeklySummary?: boolean;
  emailPromos?: boolean;
}) {
  return apiFetch('/profile/settings', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return apiFetch('/profile/password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAccountApi(confirmText: string) {
  return apiFetch('/profile/account', {
    method: 'DELETE',
    body: JSON.stringify({ confirmText }),
  });
}
