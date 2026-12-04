import { AmalanCategory, Gender, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(UserRole),
});

export const createMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
  currentCity: z.string().trim().max(100).optional().nullable(),
  whatsapp: z.string().trim().max(30).optional().nullable(),
  gender: z.nativeEnum(Gender).optional().nullable(),
});

export const updateMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter")
    .max(100)
    .optional()
    .or(z.literal("")),
  currentCity: z.string().trim().max(100).optional().nullable(),
  whatsapp: z.string().trim().max(30).optional().nullable(),
  gender: z.nativeEnum(Gender).optional().nullable(),
});

export const createTemplateSchema = z.object({
  title: z.string().trim().min(2, "Nama amalan minimal 2 karakter").max(80),
  category: z.nativeEnum(AmalanCategory),
  targetLink: z.string().trim().max(120).optional().nullable(),
  isDefault: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export async function listUsersForAdmin(q?: string) {
  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { email: { contains: q, mode: "insensitive" } },
      { profile: { fullName: { contains: q, mode: "insensitive" } } },
      { profile: { currentCity: { contains: q, mode: "insensitive" } } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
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
          currentCity: true,
          whatsapp: true,
        },
      },
      _count: {
        select: {
          articles: true,
          tadabburEntries: true,
          enrollments: true,
        },
      },
    },
  });

  return users;
}

export async function updateUserRoleForAdmin(
  adminId: string,
  targetUserId: string,
  role: UserRole,
) {
  if (role === UserRole.ADMIN) {
    throw new AppError(
      "Penambahan akun admin dinonaktifkan sementara",
      403,
    );
  }
  if (adminId === targetUserId) {
    throw new AppError("Anda tidak dapat menurunkan role akun Anda sendiri", 400);
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { role },
    select: { id: true, email: true, role: true },
  });
}

const adminUserSelect = {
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
      currentCity: true,
      whatsapp: true,
    },
  },
  _count: {
    select: {
      articles: true,
      tadabburEntries: true,
      enrollments: true,
    },
  },
} as const;

export async function createMemberForAdmin(
  raw: z.infer<typeof createMemberSchema>,
) {
  const input = createMemberSchema.parse(raw);

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    throw new AppError("Email sudah terdaftar", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: UserRole.MEMBER,
      profile: {
        create: {
          fullName: input.fullName,
          currentCity: input.currentCity || null,
          whatsapp: input.whatsapp || null,
          gender: input.gender ?? null,
        },
      },
    },
    select: adminUserSelect,
  });
}

export async function updateMemberForAdmin(
  targetUserId: string,
  raw: z.infer<typeof updateMemberSchema>,
) {
  const input = updateMemberSchema.parse(raw);

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, email: true },
  });
  if (!target) {
    throw new AppError("Member tidak ditemukan", 404);
  }

  if (input.email !== target.email) {
    const emailTaken = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });
    if (emailTaken && emailTaken.id !== targetUserId) {
      throw new AppError("Email sudah digunakan akun lain", 409);
    }
  }

  const passwordHash =
    input.password && input.password.length >= 6
      ? await bcrypt.hash(input.password, 10)
      : undefined;

  return prisma.user.update({
    where: { id: targetUserId },
    data: {
      email: input.email,
      ...(passwordHash ? { passwordHash } : {}),
      profile: {
        upsert: {
          create: {
            fullName: input.fullName,
            currentCity: input.currentCity || null,
            whatsapp: input.whatsapp || null,
            gender: input.gender ?? null,
          },
          update: {
            fullName: input.fullName,
            currentCity: input.currentCity || null,
            whatsapp: input.whatsapp || null,
            gender: input.gender ?? null,
          },
        },
      },
    },
    select: adminUserSelect,
  });
}

export async function listAmalanTemplatesForAdmin() {
  return prisma.amalanTemplate.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

export async function createAmalanTemplateForAdmin(
  raw: z.infer<typeof createTemplateSchema>,
) {
  const input = createTemplateSchema.parse(raw);
  return prisma.amalanTemplate.create({
    data: {
      title: input.title,
      category: input.category,
      targetLink: input.targetLink || null,
      isDefault: input.isDefault,
      sortOrder: input.sortOrder,
    },
  });
}

export async function deleteAmalanTemplateForAdmin(id: string) {
  await prisma.amalanTemplate.delete({ where: { id } });
}
