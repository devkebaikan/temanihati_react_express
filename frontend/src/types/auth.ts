export interface UserProfile {
  fullName: string;
  username: string | null;
  gender: 'MALE' | 'FEMALE' | null;
  avatarUrl: string | null;
  pwaStartPage: 'LAST_OPENED' | 'DASHBOARD' | 'LIGHT_JOURNEY';
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'MEMBER' | 'ADMIN';
  isVerified: boolean;
  starBalance?: number;
  profile: UserProfile | null;
}

export interface AuthSessionData {
  user: AuthUser;
  accessToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
