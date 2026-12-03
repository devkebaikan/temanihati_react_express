import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';
import type { InvoiceItem } from '../invoices/invoicesApi';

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

export interface EventDetail
  extends Omit<EventSummary, 'minPriceIdr' | 'totalMaxQuota' | 'totalBooked'> {
  userRegistration: {
    ticketId: string;
    ticketCode: string;
    status: 'PENDING' | 'PAID' | 'CANCELLED';
    quotaId: string;
    meetingPointName: string;
    invoice: {
      id: string;
      invoiceCode: string;
      status: string;
      amountIdr: number;
    } | null;
  } | null;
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
  invoice?: {
    id: string;
    invoiceCode: string;
    status: string;
    amountIdr: number;
    paymentProofUrl: string | null;
  } | null;
}

export interface PublicHomeModalData {
  id: string;
  customBadge: string;
  customCtaText: string;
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
    minPriceIdr: number;
    remainingQuota: number;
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

export async function fetchPublicHomeModal(): Promise<PublicHomeModalData | null> {
  const res = await apiFetch<ApiResponse<{ modal: PublicHomeModalData | null }>>(
    '/events/home-modal',
  );
  return res.data.modal;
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
    participantEmail: string;
    participantWhatsapp: string;
    participantCity: string;
    participantAge: number;
    notes?: string;
  },
) {
  return apiFetch<
    ApiResponse<{
      ticket: EventTicketItem;
      invoice: InvoiceItem | null;
      isFree: boolean;
    }>
  >(`/events/${eventId}/register`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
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
