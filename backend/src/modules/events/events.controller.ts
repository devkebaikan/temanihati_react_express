import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  claimTicket,
  getEventBySlug,
  listMyTickets,
  listPublicEvents,
  registerForEvent,
  simulateTicketPayment,
} from "./events.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

export async function handleListPublic(req: Request, res: Response) {
  const mode = typeof req.query.mode === "string" ? req.query.mode : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const events = await listPublicEvents({ mode, q });
  res.json({ success: true, data: { events } });
}

export async function handleGetBySlug(req: Request, res: Response) {
  const slug = String(req.params.slug ?? "");
  const event = await getEventBySlug(slug);
  res.json({ success: true, data: { event } });
}

export async function handleRegister(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const eventId = String(req.params.id ?? "");
  const ticket = await registerForEvent(userId, eventId, req.body);
  res.status(201).json({
    success: true,
    message: "Pendaftaran kegiatan berhasil",
    data: { ticket },
  });
}

export async function handleListMyTickets(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const data = await listMyTickets(userId);
  res.json({ success: true, data });
}

export async function handleClaimTicket(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const ticket = await claimTicket(userId, req.body.ticketCode);
  res.json({
    success: true,
    message: "Tiket berhasil diklaim",
    data: { ticket },
  });
}

export async function handleSimulatePayment(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const ticketId = String(req.params.id ?? "");
  const ticket = await simulateTicketPayment(userId, ticketId);
  res.json({
    success: true,
    message: "Pembayaran tiket dikonfirmasi",
    data: { ticket },
  });
}
