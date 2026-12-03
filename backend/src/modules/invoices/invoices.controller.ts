import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  getMyInvoiceById,
  listMyInvoices,
  uploadPaymentProof,
} from "./invoices.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

export async function handleListMyInvoices(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const data = await listMyInvoices(userId);
  res.json({ success: true, data });
}

export async function handleGetMyInvoiceById(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const id = String(req.params.id ?? "");
  const data = await getMyInvoiceById(userId, id);
  res.json({ success: true, data });
}

export async function handleUploadPaymentProof(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const id = String(req.params.id ?? "");
  const invoice = await uploadPaymentProof(
    userId,
    id,
    req.body.paymentProofUrl,
  );
  res.json({
    success: true,
    message:
      "Bukti transfer berhasil diunggah dan menunggu verifikasi admin",
    data: { invoice },
  });
}
