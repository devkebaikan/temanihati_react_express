import { z } from "zod";

export const registerEventSchema = z.object({
  quotaId: z.string().uuid("Pilih kategori kuota / meeting point"),
  registerForSelf: z.boolean().default(true),
  participantName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(100),
  participantEmail: z.string().trim().email("Format email tidak valid"),
  participantWhatsapp: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(20),
  participantCity: z
    .string()
    .trim()
    .min(2, "Kota domisili minimal 2 karakter")
    .max(100),
  participantAge: z.coerce
    .number()
    .int("Usia harus berupa angka bulat")
    .min(10, "Usia minimal 10 tahun")
    .max(100, "Usia maksimal 100 tahun"),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const claimTicketSchema = z.object({
  ticketCode: z.string().trim().min(4, "Kode tiket tidak valid").max(30),
});

export type RegisterEventInput = z.infer<typeof registerEventSchema>;
