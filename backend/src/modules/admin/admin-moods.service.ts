import { KabarHatiMood } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";

export const moodQuoteSchema = z.object({
  mood: z.nativeEnum(KabarHatiMood),
  motivationText: z
    .string()
    .trim()
    .min(10, "Kalimat motivasi minimal 10 karakter")
    .max(1500),
  hadithText: z
    .string()
    .trim()
    .min(10, "Teks hadits minimal 10 karakter")
    .max(2000),
  hadithSource: z
    .string()
    .trim()
    .min(3, "Sumber hadits minimal 3 karakter")
    .max(200),
  isActive: z.boolean().default(true),
});

export async function listMoodQuotesForAdmin(mood?: KabarHatiMood) {
  return prisma.moodQuote.findMany({
    where: mood ? { mood } : undefined,
    orderBy: [{ mood: "asc" }, { createdAt: "desc" }],
  });
}

export async function createMoodQuoteForAdmin(
  raw: z.infer<typeof moodQuoteSchema>,
) {
  const input = moodQuoteSchema.parse(raw);
  return prisma.moodQuote.create({
    data: {
      mood: input.mood,
      motivationText: input.motivationText,
      hadithText: input.hadithText,
      hadithSource: input.hadithSource,
      isActive: input.isActive,
    },
  });
}

export async function updateMoodQuoteForAdmin(
  id: string,
  raw: Partial<z.infer<typeof moodQuoteSchema>>,
) {
  const existing = await prisma.moodQuote.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Konten mood tidak ditemukan", 404);
  }

  const input = moodQuoteSchema.partial().parse(raw);
  return prisma.moodQuote.update({
    where: { id },
    data: {
      mood: input.mood ?? undefined,
      motivationText: input.motivationText ?? undefined,
      hadithText: input.hadithText ?? undefined,
      hadithSource: input.hadithSource ?? undefined,
      isActive: input.isActive ?? undefined,
    },
  });
}

export async function deleteMoodQuoteForAdmin(id: string) {
  const existing = await prisma.moodQuote.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Konten mood tidak ditemukan", 404);
  }
  await prisma.moodQuote.delete({ where: { id } });
}
