import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export interface EventSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string | null;
  isOnline: boolean;
  location: string | null;
  startDate: string;
  endDate: string;
  minPriceIdr: number;
  totalMaxQuota: number;
  totalBooked: number;
}

export interface EventQuotaItem {
  id: string;
  meetingPointName: string;
  maxQuota: number;
  bookedCount: number;
  remainingQuota: number;
  priceIdr: number;
}

export interface EventDetail extends Omit<EventSummary, 'minPriceIdr' | 'totalMaxQuota' | 'totalBooked'> {
  quotas: EventQuotaItem[];
}

export interface EventTicketItem {
  id: string;
  ticketCode: string;
  participantName: string;
  participantWhatsapp: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  createdAt: string;
  event: {
    title: string;
    slug: string;
    location: string | null;
    isOnline: boolean;
    startDate: string;
  };
  quota: {
    meetingPointName: string;
    priceIdr: number;
  };
}

export async function fetchPublicEvents(params: {
  mode?: string;
  q?: string;
}): Promise<EventSummary[]> {
  const qs = new URLSearchParams();
  if (params.mode && params.mode !== 'all') qs.set('mode', params.mode);
  if (params.q) qs.set('q', params.q);
  const query = qs.toString();
  const res = await apiFetch<ApiResponse<{ events: EventSummary[] }>>(
    `/events${query ? `?${query}` : ''}`,
  );
  return res.data.events;
}

export async function fetchEventBySlug(slug: string): Promise<EventDetail> {
  const res = await apiFetch<ApiResponse<{ event: EventDetail }>>(
    `/events/${slug}`,
  );
  return res.data.event;
}

export async function registerEventApi(
  eventId: string,
  payload: {
    quotaId: string;
    registerForSelf: boolean;
    participantName: string;
    participantWhatsapp: string;
  },
) {
  return apiFetch<ApiResponse<{ ticket: EventTicketItem }>>(
    `/events/${eventId}/register`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export async function fetchMyTickets(): Promise<{
  ownedTickets: EventTicketItem[];
  boughtForOthers: EventTicketItem[];
}> {
  const res = await apiFetch<
    ApiResponse<{
      ownedTickets: EventTicketItem[];
      boughtForOthers: EventTicketItem[];
    }>
  >('/events/tickets/mine');
  return res.data;
}

export async function claimTicketApi(ticketCode: string) {
  return apiFetch('/events/tickets/claim', {
    method: 'POST',
    body: JSON.stringify({ ticketCode }),
  });
}

export async function confirmTicketPaymentApi(ticketId: string) {
  return apiFetch(`/events/tickets/${ticketId}/confirm-payment`, {
    method: 'POST',
  });
}
