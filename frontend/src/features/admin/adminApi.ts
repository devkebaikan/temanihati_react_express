import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';
import type { ArticleStatus } from '../articles/articlesApi';

export interface AdminStatsData {
  kpis: {
    totalMembers: number;
    pendingArticles: number;
    publishedArticles: number;
    totalCourses: number;
    totalEnrollments: number;
    totalEvents: number;
    paidTickets: number;
    pendingTickets: number;
    waitingVerificationInvoices: number;
    pendingInvoices: number;
    totalRevenueIdr: number;
  };
  monthlyChart: Array<{
    key: string;
    label: string;
    enrollments: number;
    tickets: number;
    revenueIdr: number;
  }>;
  recentPendingArticles: Array<{
    id: string;
    title: string;
    updatedAt: string;
    author: {
      email: string;
      profile: { fullName: string } | null;
    };
  }>;
  recentInvoices: Array<{
    id: string;
    invoiceCode: string;
    targetType: 'COURSE' | 'EVENT';
    itemTitle: string;
    participantName: string;
    amountIdr: number;
    status: string;
    createdAt: string;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    startDate: string;
    isOnline: boolean;
    isPublished: boolean;
    maxQuota: number;
    booked: number;
    remainingQuota: number;
  }>;
}

export interface AdminArticleItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverUrl: string | null;
  tags: string[];
  isOfficial: boolean;
  status: ArticleStatus;
  reviewerNote: string | null;
  publishedAt: string | null;
  updatedAt: string;
  author: {
    id: string;
    email: string;
    profile: { fullName: string } | null;
  };
}

export async function fetchAdminStats(): Promise<AdminStatsData> {
  const res = await apiFetch<ApiResponse<AdminStatsData>>('/admin/stats');
  return res.data;
}

export async function fetchAdminArticles(
  status?: string,
): Promise<AdminArticleItem[]> {
  const query = status && status !== 'ALL' ? `?status=${status}` : '';
  const res = await apiFetch<ApiResponse<{ articles: AdminArticleItem[] }>>(
    `/admin/articles${query}`,
  );
  return res.data.articles;
}

export async function reviewArticleAdminApi(
  articleId: string,
  payload: {
    decision: 'PUBLISHED' | 'NEEDS_REVISION';
    reviewerNote?: string | null;
  },
) {
  return apiFetch<ApiResponse<{ article: AdminArticleItem }>>(
    `/articles/admin/${articleId}/review`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function createOfficialArticleApi(payload: {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverUrl?: string | null;
  tags: string[];
}) {
  return apiFetch<ApiResponse<{ article: AdminArticleItem }>>('/admin/articles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==========================================
// COURSES & LESSONS
// ==========================================

export interface AdminLessonItem {
  id: string;
  title: string;
  content: string | null;
  materialType: 'VIDEO' | 'PDF';
  materialUrl: string | null;
  videoUrl: string | null;
  durationMinutes: number;
  sortOrder: number;
  isFreePreview: boolean;
}

export interface AdminCourseItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string | null;
  priceIdr: number;
  isPublished: boolean;
  lessons: AdminLessonItem[];
  _count: { enrollments: number; certificates: number };
}

export async function fetchAdminCourses(): Promise<AdminCourseItem[]> {
  const res = await apiFetch<ApiResponse<{ courses: AdminCourseItem[] }>>(
    '/admin/courses',
  );
  return res.data.courses;
}

export async function createAdminCourseApi(payload: {
  title: string;
  description: string;
  thumbnailUrl?: string | null;
  priceIdr: number;
  isPublished: boolean;
}) {
  return apiFetch<ApiResponse<{ course: AdminCourseItem }>>('/admin/courses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCourseApi(
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    thumbnailUrl?: string | null;
    priceIdr: number;
    isPublished: boolean;
  }>,
) {
  return apiFetch(`/admin/courses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCourseApi(id: string) {
  return apiFetch(`/admin/courses/${id}`, { method: 'DELETE' });
}

export async function createAdminLessonApi(
  courseId: string,
  payload: {
    title: string;
    content?: string | null;
    materialType: 'VIDEO' | 'PDF';
    materialUrl: string;
    durationMinutes: number;
    sortOrder: number;
    isFreePreview: boolean;
  },
) {
  return apiFetch(`/admin/courses/${courseId}/lessons`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminLessonApi(lessonId: string) {
  return apiFetch(`/admin/courses/lessons/${lessonId}`, { method: 'DELETE' });
}

// ==========================================
// EVENTS, QUOTAS & TICKETS
// ==========================================

export interface AdminEventQuota {
  id: string;
  meetingPointName: string;
  maxQuota: number;
  priceIdr: number;
  _count: { tickets: number };
}

export interface AdminEventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string | null;
  isOnline: boolean;
  location: string | null;
  startDate: string;
  endDate: string;
  isPublished: boolean;
  quotas: AdminEventQuota[];
  _count: { tickets: number };
}

export interface AdminTicketRow {
  id: string;
  ticketCode: string;
  participantName: string;
  participantWhatsapp: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  createdAt: string;
  quota: { meetingPointName: string; priceIdr: number };
  buyer: { email: string };
}

export async function fetchAdminEvents(): Promise<AdminEventItem[]> {
  const res = await apiFetch<ApiResponse<{ events: AdminEventItem[] }>>(
    '/admin/events',
  );
  return res.data.events;
}

export async function createAdminEventApi(payload: {
  title: string;
  description: string;
  bannerUrl?: string | null;
  isOnline: boolean;
  location?: string | null;
  startDate: string;
  endDate: string;
  isPublished: boolean;
}) {
  return apiFetch('/admin/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminEventApi(
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    bannerUrl?: string | null;
    isOnline: boolean;
    location?: string | null;
    startDate: string;
    endDate: string;
    isPublished: boolean;
  }>,
) {
  return apiFetch(`/admin/events/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminEventApi(id: string) {
  return apiFetch(`/admin/events/${id}`, { method: 'DELETE' });
}

export async function createAdminQuotaApi(
  eventId: string,
  payload: { meetingPointName: string; maxQuota: number; priceIdr: number },
) {
  return apiFetch(`/admin/events/${eventId}/quotas`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminQuotaApi(quotaId: string) {
  return apiFetch(`/admin/events/quotas/${quotaId}`, { method: 'DELETE' });
}

export async function fetchAdminEventTickets(
  eventId: string,
): Promise<AdminTicketRow[]> {
  const res = await apiFetch<ApiResponse<{ tickets: AdminTicketRow[] }>>(
    `/admin/events/${eventId}/tickets`,
  );
  return res.data.tickets;
}

export async function updateAdminTicketStatusApi(
  ticketId: string,
  status: 'PENDING' | 'PAID' | 'CANCELLED',
) {
  return apiFetch(`/admin/tickets/${ticketId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

// ==========================================
// USERS, STARS & AMALAN TEMPLATES
// ==========================================

export interface AdminUserItem {
  id: string;
  email: string;
  role: 'MEMBER' | 'ADMIN';
  isVerified: boolean;
  createdAt: string;
  profile: {
    fullName: string;
    username: string | null;
    gender: 'MALE' | 'FEMALE' | null;
    currentCity: string | null;
    whatsapp: string | null;
  } | null;
  _count: {
    articles: number;
    tadabburEntries: number;
    enrollments: number;
  };
}

export interface AdminAmalanTemplate {
  id: string;
  title: string;
  category: 'SHALAT' | 'DZIKIR' | 'TILAWAH' | 'PUASA' | 'SEDEKAH' | 'HAFALAN';
  targetLink: string | null;
  isDefault: boolean;
  sortOrder: number;
}

export async function fetchAdminUsers(q?: string): Promise<AdminUserItem[]> {
  const query = q ? `?q=${encodeURIComponent(q)}` : '';
  const res = await apiFetch<ApiResponse<{ users: AdminUserItem[] }>>(
    `/admin/users${query}`,
  );
  return res.data.users;
}

export interface AdminMemberPayload {
  fullName: string;
  email: string;
  password?: string;
  currentCity?: string | null;
  whatsapp?: string | null;
  gender?: 'MALE' | 'FEMALE' | null;
}

export async function createAdminUserApi(
  payload: AdminMemberPayload & { password: string },
): Promise<AdminUserItem> {
  const res = await apiFetch<ApiResponse<{ user: AdminUserItem }>>(
    '/admin/users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return res.data.user;
}

export async function updateAdminUserApi(
  userId: string,
  payload: AdminMemberPayload,
): Promise<AdminUserItem> {
  const res = await apiFetch<ApiResponse<{ user: AdminUserItem }>>(
    `/admin/users/${userId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return res.data.user;
}

export async function updateAdminUserRoleApi(
  userId: string,
  role: 'MEMBER' | 'ADMIN',
) {
  return apiFetch(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function fetchAdminAmalans(): Promise<AdminAmalanTemplate[]> {
  const res = await apiFetch<ApiResponse<{ templates: AdminAmalanTemplate[] }>>(
    '/admin/amalans',
  );
  return res.data.templates;
}

export async function createAdminAmalanApi(payload: {
  title: string;
  category: 'SHALAT' | 'DZIKIR' | 'TILAWAH' | 'PUASA' | 'SEDEKAH' | 'HAFALAN';
  targetLink?: string | null;
  isDefault: boolean;
  sortOrder: number;
}) {
  return apiFetch('/admin/amalans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminAmalanApi(id: string) {
  return apiFetch(`/admin/amalans/${id}`, { method: 'DELETE' });
}

// ==========================================
// MOOD QUOTES
// ==========================================

export type KabarHatiMoodKey = 'HAPPY' | 'SAD' | 'ANXIOUS' | 'ANGRY' | 'TIRED';

export interface AdminMoodQuoteItem {
  id: string;
  mood: KabarHatiMoodKey;
  motivationText: string;
  hadithText: string;
  hadithSource: string;
  isActive: boolean;
  createdAt: string;
}

export async function fetchAdminMoodQuotes(
  mood?: KabarHatiMoodKey,
): Promise<AdminMoodQuoteItem[]> {
  const query = mood ? `?mood=${encodeURIComponent(mood)}` : '';
  const res = await apiFetch<ApiResponse<{ quotes: AdminMoodQuoteItem[] }>>(
    `/admin/mood-quotes${query}`,
  );
  return res.data.quotes;
}

export async function createAdminMoodQuoteApi(payload: {
  mood: KabarHatiMoodKey;
  motivationText: string;
  hadithText: string;
  hadithSource: string;
  isActive: boolean;
}) {
  return apiFetch<ApiResponse<{ quote: AdminMoodQuoteItem }>>(
    '/admin/mood-quotes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateAdminMoodQuoteApi(
  id: string,
  payload: Partial<{
    mood: KabarHatiMoodKey;
    motivationText: string;
    hadithText: string;
    hadithSource: string;
    isActive: boolean;
  }>,
) {
  return apiFetch<ApiResponse<{ quote: AdminMoodQuoteItem }>>(
    `/admin/mood-quotes/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteAdminMoodQuoteApi(id: string) {
  return apiFetch(`/admin/mood-quotes/${id}`, { method: 'DELETE' });
}

// ==========================================
// DEDICATED EDIT/DETAIL, INVOICES & HOME MODAL
// ==========================================

export async function fetchAdminCourseById(id: string): Promise<AdminCourseItem> {
  const res = await apiFetch<ApiResponse<{ course: AdminCourseItem }>>(
    `/admin/courses/${id}`,
  );
  return res.data.course;
}

export async function updateAdminLessonApi(
  lessonId: string,
  payload: {
    title: string;
    content?: string | null;
    materialType: 'VIDEO' | 'PDF';
    materialUrl: string;
    durationMinutes: number;
    sortOrder: number;
    isFreePreview: boolean;
  },
) {
  return apiFetch(`/admin/courses/lessons/${lessonId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export interface AdminCourseEnrollmentItem {
  id: string;
  participantName: string | null;
  participantEmail: string | null;
  participantWhatsapp: string | null;
  participantCity: string | null;
  participantAge: number | null;
  notes: string | null;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  enrolledAt: string;
  user: { email: string };
  invoice: { id: string; invoiceCode: string; status: string } | null;
}

export async function fetchCourseEnrollmentsAdmin(
  courseId: string,
): Promise<AdminCourseEnrollmentItem[]> {
  const res = await apiFetch<
    ApiResponse<{ enrollments: AdminCourseEnrollmentItem[] }>
  >(`/admin/courses/${courseId}/enrollments`);
  return res.data.enrollments;
}

export async function fetchAdminEventById(id: string) {
  const res = await apiFetch<
    ApiResponse<{
      event: {
        id: string;
        title: string;
        slug: string;
        description: string;
        bannerUrl: string | null;
        isOnline: boolean;
        location: string | null;
        startDate: string;
        endDate: string;
        isPublished: boolean;
        quotas: Array<{
          id: string;
          meetingPointName: string;
          maxQuota: number;
          priceIdr: number;
          _count: { tickets: number };
        }>;
        _count: { tickets: number };
      };
    }>
  >(`/admin/events/${id}`);
  return res.data.event;
}

export async function fetchAdminArticleById(
  id: string,
): Promise<AdminArticleItem> {
  const res = await apiFetch<ApiResponse<{ article: AdminArticleItem }>>(
    `/admin/articles/${id}`,
  );
  return res.data.article;
}

export async function updateOfficialArticleApi(
  id: string,
  payload: Partial<{
    title: string;
    excerpt: string;
    content: string;
    coverUrl?: string | null;
    tags: string[];
  }>,
) {
  return apiFetch<ApiResponse<{ article: AdminArticleItem }>>(
    `/admin/articles/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export interface AdminInvoiceItem {
  id: string;
  invoiceCode: string;
  targetType: 'COURSE' | 'EVENT';
  itemTitle: string;
  participantName: string;
  participantEmail: string;
  participantWhatsapp: string;
  amountIdr: number;
  paymentProofUrl: string | null;
  proofUploadedAt: string | null;
  status:
    | 'PENDING'
    | 'WAITING_VERIFICATION'
    | 'PAID'
    | 'REJECTED'
    | 'CANCELLED';
  adminNote: string | null;
  createdAt: string;
  user: { id: string; email: string };
}

export async function fetchAdminInvoices(params?: {
  status?: string;
  q?: string;
}): Promise<AdminInvoiceItem[]> {
  const qs = new URLSearchParams();
  if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
  if (params?.q) qs.set('q', params.q);
  const query = qs.toString();
  const res = await apiFetch<ApiResponse<{ invoices: AdminInvoiceItem[] }>>(
    `/admin/invoices${query ? `?${query}` : ''}`,
  );
  return res.data.invoices;
}

export async function verifyAdminInvoiceApi(
  invoiceId: string,
  payload: { status: 'PAID' | 'REJECTED' | 'CANCELLED'; adminNote?: string | null },
) {
  return apiFetch(`/admin/invoices/${invoiceId}/verify`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export interface AdminHomeModalData {
  key: string;
  isActive: boolean;
  eventId: string | null;
  customBadge: string | null;
  customCtaText: string | null;
  event: {
    id: string;
    title: string;
    slug: string;
    isPublished: boolean;
  } | null;
}

export async function fetchAdminHomeModal(): Promise<AdminHomeModalData> {
  const res = await apiFetch<ApiResponse<{ modal: AdminHomeModalData }>>(
    '/admin/home-modal',
  );
  return res.data.modal;
}

export async function updateAdminHomeModalApi(payload: {
  isActive: boolean;
  eventId: string | null;
  customBadge?: string | null;
  customCtaText?: string | null;
}) {
  return apiFetch<ApiResponse<{ modal: AdminHomeModalData }>>(
    '/admin/home-modal',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
}
