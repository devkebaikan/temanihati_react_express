import { TadabburStatus, TadabburVisibility } from "@prisma/client";
import { z } from "zod";

export const ayahRefSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  surahName: z.string().trim().min(1).max(60),
  startAyah: z.number().int().min(1).max(286),
  endAyah: z.number().int().min(1).max(286),
});

export const createTadabburSchema = z.object({
  ayahRefs: z
    .array(ayahRefSchema)
    .min(1, "Pilih minimal 1 ayat rujukan")
    .max(10, "Maksimal 10 rentang ayat"),
  content: z
    .string()
    .trim()
    .min(10, "Catatan tadabbur minimal 10 karakter")
    .max(5000, "Maksimal 5000 karakter"),
  whatToCarry: z
    .string()
    .trim()
    .max(2000, "Maksimal 2000 karakter")
    .optional()
    .nullable(),
  visibility: z.nativeEnum(TadabburVisibility).default(TadabburVisibility.PRIVATE),
  status: z.nativeEnum(TadabburStatus).default(TadabburStatus.PUBLISHED),
  localDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export const updateTadabburSchema = createTadabburSchema.partial();

export type CreateTadabburInput = z.infer<typeof createTadabburSchema>;
export type UpdateTadabburInput = z.infer<typeof updateTadabburSchema>;
