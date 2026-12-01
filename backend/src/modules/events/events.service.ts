import crypto from "crypto";
import { TicketStatus } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type { RegisterEventInput } from "./events.schema";

export async function listPublicEvents(params: { mode?: string; q?: string }) {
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

export async function getEventBySlug(slug: string) {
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

    const activeCount = await tx.eventTicket.count({
      where: {
        quotaId: quota.id,
        status: { not: TicketStatus.CANCELLED },
      },
    });

    if (activeCount >= quota.maxQuota) {
      throw new AppError("Kuota untuk kategori ini sudah penuh", 400);
    }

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
        participantWhatsapp: input.participantWhatsapp,
        ticketCode,
        status: quota.priceIdr === 0 ? TicketStatus.PAID : TicketStatus.PENDING,
      },
      include: {
        event: { select: { title: true, slug: true, startDate: true } },
        quota: { select: { meetingPointName: true, priceIdr: true } },
      },
    });

    return ticket;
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

export async function simulateTicketPayment(userId: string, ticketId: string) {
  const ticket = await prisma.eventTicket.findFirst({
    where: { id: ticketId, buyerId: userId },
  });
  if (!ticket) {
    throw new AppError("Tiket tidak ditemukan", 404);
  }
  if (ticket.status === TicketStatus.PAID) {
    return ticket;
  }

  return prisma.eventTicket.update({
    where: { id: ticketId },
    data: { status: TicketStatus.PAID },
  });
}
