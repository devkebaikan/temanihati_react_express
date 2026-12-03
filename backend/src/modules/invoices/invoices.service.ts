import { InvoiceStatus, TicketStatus } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type { VerifyInvoiceInput } from "./invoices.schema";

export const PAYMENT_ACCOUNT_INFO = {
  bankName: "Bank Syariah Indonesia (BSI)",
  accountNumber: "7123456789",
  accountHolder: "Yayasan Temani Hati Indonesia",
  midtransReady: false,
  instruction:
    "Silakan transfer sesuai nominal tagihan ke rekening di bawah ini, lalu unggah bukti transfer agar admin dapat memverifikasi pendaftaranmu. Integrasi pembayaran otomatis Midtrans akan segera hadir.",
};

export async function listMyInvoices(userId: string) {
  const invoices = await prisma.invoice.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      course: { select: { id: true, title: true, slug: true } },
      event: { select: { id: true, title: true, slug: true, startDate: true } },
      ticket: { select: { id: true, ticketCode: true, status: true } },
      enrollment: { select: { id: true, status: true } },
    },
  });

  return { invoices, paymentInfo: PAYMENT_ACCOUNT_INFO };
}

export async function getMyInvoiceById(userId: string, invoiceId: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, userId },
    include: {
      course: { select: { id: true, title: true, slug: true } },
      event: {
        select: {
          id: true,
          title: true,
          slug: true,
          startDate: true,
          location: true,
          isOnline: true,
        },
      },
      ticket: { select: { id: true, ticketCode: true, status: true } },
      enrollment: { select: { id: true, status: true } },
    },
  });

  if (!invoice) {
    throw new AppError("Invoice tidak ditemukan", 404);
  }

  return { invoice, paymentInfo: PAYMENT_ACCOUNT_INFO };
}

export async function uploadPaymentProof(
  userId: string,
  invoiceId: string,
  paymentProofUrl: string,
) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, userId },
  });

  if (!invoice) {
    throw new AppError("Invoice tidak ditemukan", 404);
  }

  if (invoice.status === InvoiceStatus.PAID) {
    throw new AppError("Invoice ini sudah lunas", 400);
  }
  if (invoice.status === InvoiceStatus.CANCELLED) {
    throw new AppError("Invoice ini sudah dibatalkan", 400);
  }

  const updated = await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      paymentProofUrl,
      proofUploadedAt: new Date(),
      status: InvoiceStatus.WAITING_VERIFICATION,
      adminNote: null,
    },
  });

  return updated;
}

export async function listAdminInvoices(params: {
  status?: string;
  q?: string;
}) {
  const where: Record<string, unknown> = {};

  if (
    params.status &&
    Object.values(InvoiceStatus).includes(params.status as InvoiceStatus)
  ) {
    where.status = params.status;
  }

  if (params.q) {
    where.OR = [
      { invoiceCode: { contains: params.q, mode: "insensitive" } },
      { itemTitle: { contains: params.q, mode: "insensitive" } },
      { participantName: { contains: params.q, mode: "insensitive" } },
      { participantEmail: { contains: params.q, mode: "insensitive" } },
    ];
  }

  return prisma.invoice.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, email: true } },
      course: { select: { id: true, title: true, slug: true } },
      event: { select: { id: true, title: true, slug: true } },
      ticket: { select: { id: true, ticketCode: true, status: true } },
      enrollment: { select: { id: true, status: true } },
    },
  });
}

export async function verifyInvoice(
  invoiceId: string,
  input: VerifyInvoiceInput,
) {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      throw new AppError("Invoice tidak ditemukan", 404);
    }

    const nextStatus = input.status as InvoiceStatus;
    const updatedInvoice = await tx.invoice.update({
      where: { id: invoiceId },
      data: {
        status: nextStatus,
        adminNote: input.adminNote ?? null,
        paidAt: nextStatus === InvoiceStatus.PAID ? new Date() : invoice.paidAt,
      },
    });

    if (nextStatus === InvoiceStatus.PAID) {
      if (invoice.enrollmentId) {
        await tx.enrollment.update({
          where: { id: invoice.enrollmentId },
          data: { status: TicketStatus.PAID },
        });
      }
      if (invoice.ticketId) {
        await tx.eventTicket.update({
          where: { id: invoice.ticketId },
          data: { status: TicketStatus.PAID },
        });
      }
    } else if (nextStatus === InvoiceStatus.CANCELLED) {
      if (invoice.enrollmentId) {
        await tx.enrollment.update({
          where: { id: invoice.enrollmentId },
          data: { status: TicketStatus.CANCELLED },
        });
      }
      if (invoice.ticketId) {
        await tx.eventTicket.update({
          where: { id: invoice.ticketId },
          data: { status: TicketStatus.CANCELLED },
        });
      }
    }

    return updatedInvoice;
  });
}
