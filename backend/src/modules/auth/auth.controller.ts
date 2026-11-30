import type { CookieOptions, Request, Response } from "express";
import { env } from "../../config/env";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  getCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
  registerUser,
} from "./auth.service";

const REFRESH_COOKIE_NAME = "refreshToken";

function getRefreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  };
}

export async function handleRegister(req: Request, res: Response) {
  const { user, accessToken, rawRefreshToken } = await registerUser(req.body);

  res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, getRefreshCookieOptions());
  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: { user, accessToken },
  });
}

export async function handleLogin(req: Request, res: Response) {
  const { user, accessToken, rawRefreshToken } = await loginUser(req.body);

  res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, getRefreshCookieOptions());
  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { user, accessToken },
  });
}

export async function handleRefresh(req: Request, res: Response) {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
    | string
    | undefined;

  if (!rawRefreshToken) {
    throw new AppError("Refresh token tidak ditemukan", 401);
  }

  const { user, accessToken, rawRefreshToken: nextRefreshToken } =
    await refreshSession(rawRefreshToken);

  res.cookie(REFRESH_COOKIE_NAME, nextRefreshToken, getRefreshCookieOptions());
  res.status(200).json({
    success: true,
    data: { user, accessToken },
  });
}

export async function handleLogout(req: Request, res: Response) {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
    | string
    | undefined;

  await logoutSession(rawRefreshToken);

  res.clearCookie(REFRESH_COOKIE_NAME, {
    path: "/api/v1/auth",
  });

  res.status(200).json({
    success: true,
    message: "Logout berhasil",
  });
}

export async function handleMe(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }

  const user = await getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    data: { user },
  });
}
