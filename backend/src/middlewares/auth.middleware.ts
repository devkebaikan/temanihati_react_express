import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { AppError } from "./error.middleware";
import { verifyAccessToken } from "../utils/jwt";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError("Token autentikasi tidak ditemukan", 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError("Token autentikasi kosong", 401);
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    throw new AppError("Token tidak valid atau sudah kedaluwarsa", 401);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError("Tidak terautentikasi", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("Anda tidak memiliki akses untuk fitur ini", 403);
    }
    next();
  };
}
