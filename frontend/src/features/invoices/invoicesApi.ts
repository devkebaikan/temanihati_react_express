import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export type InvoiceStatus =
  | 'PENDING'
  | 'WAITING_VERIFICATION'
  | 'PAID'
  | 'REJECTED'
  | 'CANCELLED';

export interface InvoiceItem {
  id: string;
  invoiceCode: string;
  targetType: 'COURSE' | 'EVENT';
  courseId: string | null;
  eventId: string | null;
  enrollmentId: string | null;
  ticketId: string | null;
  itemTitle: string;
  participantName: string;
  participantEmail: string;
  participantWhatsapp: string;
  amountIdr: number;
  paymentMethod: string;
  paymentProofUrl: string | null;
  proofUploadedAt: string | null;
  status: InvoiceStatus;
  adminNote: string | null;
  expiresAt: string | null;
  paidAt: string | null;
  createdAt: string;
  course?: { id: string; title: string; slug: string } | null;
  event?: {
    id: string;
    title: string;
    slug: string;
    startDate: string;
    location?: string | null;
    isOnline?: boolean;
  } | null;
  ticket?: { id: string; ticketCode: string; status: string } | null;
  enrollment?: { id: string; status: string } | null;
}

export interface PaymentAccountInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  midtransReady: boolean;
  instruction: string;
}

export async function fetchMyInvoices(): Promise<{
  invoices: InvoiceItem[];
  paymentInfo: PaymentAccountInfo;
}> {
  const res = await apiFetch<
    ApiResponse<{ invoices: InvoiceItem[]; paymentInfo: PaymentAccountInfo }>
  >('/invoices/mine');
  return res.data;
}

export async function fetchMyInvoiceById(id: string): Promise<{
  invoice: InvoiceItem;
  paymentInfo: PaymentAccountInfo;
}> {
  const res = await apiFetch<
    ApiResponse<{ invoice: InvoiceItem; paymentInfo: PaymentAccountInfo }>
  >(`/invoices/${id}`);
  return res.data;
}

export async function uploadInvoiceProofApi(
  invoiceId: string,
  paymentProofUrl: string,
): Promise<InvoiceItem> {
  const res = await apiFetch<ApiResponse<{ invoice: InvoiceItem }>>(
    `/invoices/${invoiceId}/proof`,
    {
      method: 'POST',
      body: JSON.stringify({ paymentProofUrl }),
    },
  );
  return res.data.invoice;
}
