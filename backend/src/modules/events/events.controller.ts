import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import { verifyAccessToken } from "../../utils/jwt";
import {
  claimTicket,
  getEventBySlug,
  getPublicHomeModal,
  listMyTickets,
  listPublicEvents,
  registerForEvent,
} from "./events.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

function getOptionalUserId(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return undefined;
  try {
    const payload = verifyAccessToken(authHeader.slice(7).trim());
    return payload.sub;
  } catch {
    return undefined;
  }
}

export async function handleListPublic(req: Request, res: Response) {
  const mode = typeof req.query.mode === "string" ? req.query.mode : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const events = await listPublicEvents({ mode, q });
  res.json({ success: true, data: { events } });
}

export async function handleGetHomeModal(_req: Request, res: Response) {
  const modal = await getPublicHomeModal();
  res.json({ success: true, data: { modal } });
}

export async function handleGetBySlug(req: Request, res: Response) {
  const slug = String(req.params.slug ?? "");
  const userId = getOptionalUserId(req);
  const event = await getEventBySlug(slug, userId);
  res.json({ success: true, data: { event } });
}

export async function handleRegister(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const eventId = String(req.params.id ?? "");
  const result = await registerForEvent(userId, eventId, req.body);
  res.status(201).json({
    success: true,
    message: result.isFree
      ? "Pendaftaran kegiatan gratis berhasil"
      : "Invoice pendaftaran kegiatan berhasil dibuat",
    data: result,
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
