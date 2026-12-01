import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  createTadabbur,
  deleteTadabbur,
  listMyTadabbur,
  listPublicTadabbur,
  updateTadabbur,
} from "./tadabbur.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

export async function handleListPublic(_req: Request, res: Response) {
  const entries = await listPublicTadabbur();
  res.json({ success: true, data: { entries } });
}

export async function handleListMine(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const entries = await listMyTadabbur(userId);
  res.json({ success: true, data: { entries } });
}

export async function handleCreate(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const result = await createTadabbur(userId, req.body);
  res.status(201).json({ success: true, data: result });
}

export async function handleUpdate(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const entryId = String(req.params.id ?? "");
  const result = await updateTadabbur(userId, entryId, req.body);
  res.json({ success: true, data: result });
}

export async function handleDelete(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const entryId = String(req.params.id ?? "");
  await deleteTadabbur(userId, entryId);
  res.json({ success: true, message: "Catatan tadabbur dihapus" });
}
