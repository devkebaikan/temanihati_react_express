import bcrypt from "bcryptjs";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
} from "../../utils/jwt";
import type { LoginInput, RegisterInput } from "./auth.schema";

const REFRESH_TOKEN_TTL_DAYS = 30;

function getRefreshExpiryDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + REFRESH_TOKEN_TTL_DAYS);
  return date;
}

async function issueSessionTokens(user: {
  id: string;
  email: string;
  role: "MEMBER" | "ADMIN";
}) {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  const rawRefreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawRefreshToken),
      expiresAt: getRefreshExpiryDate(),
    },
  });

  return { accessToken, rawRefreshToken };
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError("Email sudah terdaftar", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        profile: {
          create: {
            fullName: input.fullName,
          },
        },
        settings: {
          create: {},
        },
      },
      select: {
        id: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        profile: {
          select: {
            fullName: true,
            username: true,
            gender: true,
            avatarUrl: true,
            pwaStartPage: true,
          },
        },
      },
    });

    return createdUser;
  });

  const { accessToken, rawRefreshToken } = await issueSessionTokens(user);

  return { user, accessToken, rawRefreshToken };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      isVerified: true,
      profile: {
        select: {
          fullName: true,
          username: true,
          gender: true,
          avatarUrl: true,
          pwaStartPage: true,
        },
      },
    },
  });

  if (!user || !user.passwordHash) {
    throw new AppError("Email atau password salah", 401);
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    throw new AppError("Email atau password salah", 401);
  }

  const { accessToken, rawRefreshToken } = await issueSessionTokens(user);
  const { passwordHash: _removed, ...safeUser } = user;

  return { user: safeUser, accessToken, rawRefreshToken };
}

export async function refreshSession(rawRefreshToken: string) {
  const tokenHash = hashToken(rawRefreshToken);

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          isVerified: true,
          profile: {
            select: {
              fullName: true,
              username: true,
              gender: true,
              avatarUrl: true,
              pwaStartPage: true,
            },
          },
        },
      },
    },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError("Sesi refresh tidak valid atau telah berakhir", 401);
  }

  // Rotate refresh token: revoke old token and issue a new pair
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const { accessToken, rawRefreshToken: nextRefreshToken } =
    await issueSessionTokens(stored.user);

  return {
    user: stored.user,
    accessToken,
    rawRefreshToken: nextRefreshToken,
  };
}

export async function logoutSession(rawRefreshToken?: string) {
  if (!rawRefreshToken) return;

  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      isVerified: true,
      createdAt: true,
      profile: true,
      settings: true,
    },
  });

  if (!user) {
    throw new AppError("Pengguna tidak ditemukan", 404);
  }

  const starSummary = await prisma.starLedger.aggregate({
    where: { userId },
    _sum: { amount: true },
  });

  return {
    ...user,
    starBalance: starSummary._sum.amount ?? 0,
  };
}
