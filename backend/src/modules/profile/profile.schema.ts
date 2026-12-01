import { Gender, PwaStartPage } from "@prisma/client";
import { z } from "zod";

export const socialLinksSchema = z
  .object({
    twitter: z.string().trim().max(120).optional().or(z.literal("")),
    linkedin: z.string().trim().max(120).optional().or(z.literal("")),
    instagram: z.string().trim().max(120).optional().or(z.literal("")),
    website: z.string().trim().max(150).optional().or(z.literal("")),
  })
  .optional();

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(100),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Username hanya boleh huruf, angka, dan underscore")
    .optional()
    .nullable()
    .or(z.literal("")),
  whatsapp: z.string().trim().max(20).optional().nullable().or(z.literal("")),
  gender: z.nativeEnum(Gender).optional().nullable(),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD")
    .optional()
    .nullable()
    .or(z.literal("")),
  originCity: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  currentCity: z.string().trim().max(60).optional().nullable().or(z.literal("")),
  bio: z.string().trim().max(500, "Bio maksimal 500 karakter").optional().nullable().or(z.literal("")),
  avatarUrl: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  isPublicAuthor: z.boolean().optional(),
  authorSlug: z
    .string()
    .trim()
    .min(3, "Slug penulis minimal 3 karakter")
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .optional()
    .nullable()
    .or(z.literal("")),
  socialLinks: socialLinksSchema,
  pwaStartPage: z.nativeEnum(PwaStartPage).optional(),
});

export const updateSettingsSchema = z.object({
  prayerCityId: z.string().trim().min(1).max(10).optional(),
  prayerCityName: z.string().trim().min(1).max(60).optional(),
  dailyLessonGoal: z.number().int().min(1).max(20).optional(),
  emailCourseUpdates: z.boolean().optional(),
  emailNewMaterials: z.boolean().optional(),
  emailTransactions: z.boolean().optional(),
  emailWeeklySummary: z.boolean().optional(),
  emailPromos: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter").max(100),
});

export const deleteAccountSchema = z.object({
  confirmText: z.literal("HAPUS AKUN", {
    message: 'Ketik "HAPUS AKUN" untuk mengonfirmasi penghapusan',
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
