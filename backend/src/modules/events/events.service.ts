import crypto from "crypto";
import {
  InvoiceStatus,
  InvoiceTargetType,
  TicketStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type { RegisterEventInput } from "./events.schema";

export async function listPublicEvents(params: {
  mode?: string;
  q?: string;
  limit?: number;
}) {
  const where: Record<string, unknown> = {
    isPublished: true,
  };

  if (params.mode === "online") {
    where.isOnline = true;
  } else if (params.mode === "offline") {
    where.isOnline = false;
  }

  if (params.q) {
    where.OR = [
      { title: { contains: params.q, mode: "insensitive" } },
      { location: { contains: params.q, mode: "insensitive" } },
    ];
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: { startDate: "asc" },
    take: params.limit,
    include: {
      quotas: {
        include: {
          _count: {
            select: {
              tickets: {
                where: { status: { not: TicketStatus.CANCELLED } },
              },
            },
          },
        },
      },
    },
  });

  return events.map((ev) => {
    const totalMax = ev.quotas.reduce((s, q) => s + q.maxQuota, 0);
    const totalBooked = ev.quotas.reduce((s, q) => s + q._count.tickets, 0);
    const minPrice =
      ev.quotas.length > 0
        ? Math.min(...ev.quotas.map((q) => q.priceIdr))
        : 0;

    return {
      id: ev.id,
      title: ev.title,
      slug: ev.slug,
      description: ev.description,
      bannerUrl: ev.bannerUrl,
      isOnline: ev.isOnline,
      location: ev.location,
      startDate: ev.startDate,
      endDate: ev.endDate,
      minPriceIdr: minPrice,
      totalMaxQuota: totalMax,
      totalBooked,
    };
  });
}

export async function getEventBySlug(slug: string, userId?: string) {
  const ev = await prisma.event.findUnique({
    where: { slug },
    include: {
      quotas: {
        include: {
          _count: {
            select: {
              tickets: {
                where: { status: { not: TicketStatus.CANCELLED } },
              },
            },
          },
        },
      },
    },
  });

  if (!ev || !ev.isPublished) {
    throw new AppError("Kegiatan tidak ditemukan", 404);
  }

  let userRegistration: {
    ticketId: string;
    ticketCode: string;
    status: TicketStatus;
    quotaId: string;
    meetingPointName: string;
    invoice: {
      id: string;
      invoiceCode: string;
      status: InvoiceStatus;
      amountIdr: number;
    } | null;
  } | null = null;

  if (userId) {
    const existingTicket = await prisma.eventTicket.findFirst({
      where: {
        eventId: ev.id,
        status: { not: TicketStatus.CANCELLED },
        OR: [{ ownerId: userId }, { buyerId: userId }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        quota: { select: { meetingPointName: true } },
        invoice: {
          select: {
            id: true,
            invoiceCode: true,
            status: true,
            amountIdr: true,
          },
        },
      },
    });

    if (existingTicket) {
      userRegistration = {
        ticketId: existingTicket.id,
        ticketCode: existingTicket.ticketCode,
        status: existingTicket.status,
        quotaId: existingTicket.quotaId,
        meetingPointName: existingTicket.quota.meetingPointName,
        invoice: existingTicket.invoice ?? null,
      };
    }
  }

  return {
    id: ev.id,
    title: ev.title,
    slug: ev.slug,
    description: ev.description,
    bannerUrl: ev.bannerUrl,
    isOnline: ev.isOnline,
    location: ev.location,
    startDate: ev.startDate,
    endDate: ev.endDate,
    userRegistration,
    quotas: ev.quotas.map((q) => ({
      id: q.id,
      meetingPointName: q.meetingPointName,
      maxQuota: q.maxQuota,
      bookedCount: q._count.tickets,
      remainingQuota: Math.max(0, q.maxQuota - q._count.tickets),
      priceIdr: q.priceIdr,
    })),
  };
}

export async function registerForEvent(
  userId: string,
  eventId: string,
  input: RegisterEventInput,
) {
  return prisma.$transaction(async (tx) => {
    const quota = await tx.eventQuota.findFirst({
      where: { id: input.quotaId, eventId },
      include: { event: true },
    });

    if (!quota || !quota.event.isPublished) {
      throw new AppError("Kategori tiket atau kegiatan tidak ditemukan", 404);
    }

    if (new Date() > quota.event.endDate) {
      throw new AppError(
        "Kegiatan ini sudah berakhir dan pendaftaran telah ditutup",
        400,
      );
    }

    const existingTicket = await tx.eventTicket.findFirst({
      where: {
        eventId,
        status: { not: TicketStatus.CANCELLED },
        OR: [{ ownerId: userId }, { buyerId: userId }],
      },
    });

    if (existingTicket) {
      throw new AppError(
        "Kamu sudah terdaftar pada kegiatan ini dan tidak dapat mendaftar dua kali",
        400,
      );
    }

    const activeCount = await tx.eventTicket.count({
      where: {
        quotaId: quota.id,
        status: { not: TicketStatus.CANCELLED },
      },
    });

    if (activeCount >= quota.maxQuota) {
      throw new AppError("Kuota untuk kategori ini sudah penuh", 400);
    }

    const isFree = quota.priceIdr === 0;
    const ticketCode = `TH-EVT-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const ticket = await tx.eventTicket.create({
      data: {
        eventId,
        quotaId: quota.id,
        buyerId: userId,
        ownerId: input.registerForSelf ? userId : null,
        participantName: input.participantName,
        participantEmail: input.participantEmail,
        participantWhatsapp: input.participantWhatsapp,
        participantCity: input.participantCity,
        participantAge: input.participantAge,
        notes: input.notes ?? null,
        ticketCode,
        status: isFree ? TicketStatus.PAID : TicketStatus.PENDING,
      },
      include: {
        event: { select: { title: true, slug: true, startDate: true } },
        quota: { select: { meetingPointName: true, priceIdr: true } },
      },
    });

    if (isFree) {
      return { ticket, invoice: null, isFree: true };
    }

    const invoiceCode = `INV-EVT-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const invoice = await tx.invoice.create({
      data: {
        invoiceCode,
        userId,
        targetType: InvoiceTargetType.EVENT,
        eventId,
        ticketId: ticket.id,
        itemTitle: `${quota.event.title} (${quota.meetingPointName})`,
        participantName: input.participantName,
        participantEmail: input.participantEmail,
        participantWhatsapp: input.participantWhatsapp,
        amountIdr: quota.priceIdr,
        status: InvoiceStatus.PENDING,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return { ticket, invoice, isFree: false };
  });
}

export async function listMyTickets(userId: string) {
  const [ownedTickets, boughtForOthers] = await Promise.all([
    prisma.eventTicket.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        event: {
          select: {
            title: true,
            slug: true,
            location: true,
            isOnline: true,
            startDate: true,
          },
        },
        quota: { select: { meetingPointName: true, priceIdr: true } },
        invoice: {
          select: {
            id: true,
            invoiceCode: true,
            status: true,
            amountIdr: true,
            paymentProofUrl: true,
          },
        },
      },
    }),
    prisma.eventTicket.findMany({
      where: {
        buyerId: userId,
        OR: [{ ownerId: null }, { NOT: { ownerId: userId } }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        event: {
          select: {
            title: true,
            slug: true,
            location: true,
            isOnline: true,
            startDate: true,
          },
        },
        quota: { select: { meetingPointName: true, priceIdr: true } },
        invoice: {
          select: {
            id: true,
            invoiceCode: true,
            status: true,
            amountIdr: true,
            paymentProofUrl: true,
          },
        },
      },
    }),
  ]);

  return { ownedTickets, boughtForOthers };
}

export async function claimTicket(userId: string, ticketCode: string) {
  const ticket = await prisma.eventTicket.findUnique({
    where: { ticketCode: ticketCode.toUpperCase() },
  });

  if (!ticket) {
    throw new AppError("Kode tiket tidak ditemukan", 404);
  }
  if (ticket.ownerId) {
    throw new AppError("Tiket ini sudah diklaim oleh peserta lain", 400);
  }

  return prisma.eventTicket.update({
    where: { id: ticket.id },
    data: { ownerId: userId },
  });
}

export async function getPublicHomeModal() {
  const modal = await prisma.homeEventModal.findUnique({
    where: { key: "home_event_modal" },
    include: {
      event: {
        include: {
          quotas: {
            include: {
              _count: {
                select: {
                  tickets: {
                    where: { status: { not: TicketStatus.CANCELLED } },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!modal || !modal.isActive || !modal.event || !modal.event.isPublished) {
    return null;
  }

  const ev = modal.event;
  const totalMax = ev.quotas.reduce((s, q) => s + q.maxQuota, 0);
  const totalBooked = ev.quotas.reduce((s, q) => s + q._count.tickets, 0);
  const minPriceIdr =
    ev.quotas.length > 0 ? Math.min(...ev.quotas.map((q) => q.priceIdr)) : 0;

  return {
    id: modal.id,
    customBadge: modal.customBadge || "Sedang Berlangsung",
    customCtaText: modal.customCtaText || "Lihat Detail & Daftar",
    event: {
      id: ev.id,
      title: ev.title,
      slug: ev.slug,
      description: ev.description,
      bannerUrl: ev.bannerUrl,
      isOnline: ev.isOnline,
      location: ev.location,
      startDate: ev.startDate,
      endDate: ev.endDate,
      minPriceIdr,
      remainingQuota: Math.max(0, totalMax - totalBooked),
    },
  };
}
