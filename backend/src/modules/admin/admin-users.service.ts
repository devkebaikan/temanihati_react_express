import { AmalanCategory, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(UserRole),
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
  if (adminId === targetUserId && role !== UserRole.ADMIN) {
    throw new AppError("Anda tidak dapat menurunkan role akun Anda sendiri", 400);
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { role },
    select: { id: true, email: true, role: true },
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
