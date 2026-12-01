import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  changePassword,
  deleteAccount,
  getProfileAndSettings,
  updateProfile,
  updateSettings,
} from "./profile.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

export async function handleGetProfile(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const data = await getProfileAndSettings(userId);
  res.json({ success: true, data });
}

export async function handleUpdateProfile(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const profile = await updateProfile(userId, req.body);
  res.json({
    success: true,
    message: "Profil berhasil diperbarui",
    data: { profile },
  });
}

export async function handleUpdateSettings(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const settings = await updateSettings(userId, req.body);
  res.json({
    success: true,
    message: "Pengaturan berhasil disimpan",
    data: { settings },
  });
}

export async function handleChangePassword(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  await changePassword(userId, req.body);
  res.json({
    success: true,
    message: "Password berhasil diubah",
  });
}

export async function handleDeleteAccount(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  await deleteAccount(userId);
  res.clearCookie("refreshToken", { path: "/api/v1/auth" });
  res.json({
    success: true,
    message: "Akun berhasil dihapus secara permanen",
  });
}
