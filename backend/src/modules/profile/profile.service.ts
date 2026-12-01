import bcrypt from "bcryptjs";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type {
  ChangePasswordInput,
  UpdateProfileInput,
  UpdateSettingsInput,
} from "./profile.schema";

export async function getProfileAndSettings(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      isVerified: true,
      passwordHash: true,
      createdAt: true,
      profile: true,
      settings: true,
    },
  });

  if (!user) {
    throw new AppError("Pengguna tidak ditemukan", 404);
  }

  const { passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    hasPassword: Boolean(passwordHash),
  };
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const cleanUsername = input.username ? input.username.trim() : null;
  const cleanAuthorSlug = input.authorSlug ? input.authorSlug.trim().toLowerCase() : null;

  if (cleanUsername) {
    const existingUsername = await prisma.profile.findFirst({
      where: { username: cleanUsername, NOT: { userId } },
    });
    if (existingUsername) {
      throw new AppError("Username sudah digunakan oleh pengguna lain", 409);
    }
  }

  if (cleanAuthorSlug) {
    const existingSlug = await prisma.profile.findFirst({
      where: { authorSlug: cleanAuthorSlug, NOT: { userId } },
    });
    if (existingSlug) {
      throw new AppError("URL penulis sudah digunakan oleh pengguna lain", 409);
    }
  }

  const birthDate = input.birthDate
    ? new Date(`${input.birthDate}T00:00:00.000Z`)
    : null;

  const profile = await prisma.profile.update({
    where: { userId },
    data: {
      fullName: input.fullName,
      username: cleanUsername,
      whatsapp: input.whatsapp || null,
      gender: input.gender ?? null,
      birthDate,
      originCity: input.originCity || null,
      currentCity: input.currentCity || null,
      bio: input.bio || null,
      avatarUrl: input.avatarUrl === undefined ? undefined : input.avatarUrl || null,
      isPublicAuthor: input.isPublicAuthor ?? false,
      authorSlug: cleanAuthorSlug,
      socialLinks: input.socialLinks ?? undefined,
      pwaStartPage: input.pwaStartPage ?? undefined,
    },
  });

  return profile;
}

export async function updateSettings(
  userId: string,
  input: UpdateSettingsInput,
) {
  return prisma.userSettings.upsert({
    where: { userId },
    create: {
      userId,
      ...input,
    },
    update: input,
  });
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });

  if (!user || !user.passwordHash) {
    throw new AppError(
      "Akun ini tidak memiliki password lokal (login via Google)",
      400,
    );
  }

  const isMatch = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError("Password saat ini tidak sesuai", 400);
  }

  const newHash = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });
}

export async function deleteAccount(userId: string) {
  await prisma.user.delete({ where: { id: userId } });
}
