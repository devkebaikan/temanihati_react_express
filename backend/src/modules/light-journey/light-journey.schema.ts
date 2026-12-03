import { AmalanCategory, Gender, KabarHatiMood } from "@prisma/client";
import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const monthRegex = /^\d{4}-\d{2}$/;

export const updateGenderSchema = z.object({
  gender: z.nativeEnum(Gender),
});

export const toggleAmalanSchema = z.object({
  userAmalanId: z.string().uuid("ID amalan tidak valid"),
  date: z.string().regex(dateRegex, "Format tanggal harus YYYY-MM-DD"),
  hijriDate: z.string().min(1).max(60),
});

export const createAmalanSchema = z.object({
  customTitle: z.string().trim().min(2, "Nama amalan minimal 2 karakter").max(80),
  category: z.nativeEnum(AmalanCategory),
  targetLink: z.string().trim().max(120).optional(),
});

export const updateAmalanSchema = z.object({
  customTitle: z.string().trim().min(2).max(80).optional(),
  category: z.nativeEnum(AmalanCategory).optional(),
  isActive: z.boolean().optional(),
});

export const haidDateSchema = z.object({
  date: z.string().regex(dateRegex, "Format tanggal harus YYYY-MM-DD"),
});

export const kabarHatiSchema = z.object({
  date: z.string().regex(dateRegex, "Format tanggal harus YYYY-MM-DD"),
  mood: z.nativeEnum(KabarHatiMood),
  source: z.enum(["dashboard", "light-journey"]).optional().default("dashboard"),
});

export const createTaakhiSchema = z.object({
  name: z.string().trim().min(2, "Nama grup minimal 2 karakter").max(50),
});

export const joinTaakhiSchema = z.object({
  inviteCode: z.string().trim().min(4, "Kode undangan tidak valid").max(20),
});

export const monthQuerySchema = z.object({
  month: z.string().regex(monthRegex, "Format bulan harus YYYY-MM"),
});
