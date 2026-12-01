import { z } from "zod";

export const registerEventSchema = z.object({
  quotaId: z.string().uuid("Pilih meeting point / kategori tiket"),
  registerForSelf: z.boolean().default(true),
  participantName: z
    .string()
    .trim()
    .min(2, "Nama peserta minimal 2 karakter")
    .max(100),
  participantWhatsapp: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(20),
});

export const claimTicketSchema = z.object({
  ticketCode: z.string().trim().min(4, "Kode tiket tidak valid").max(30),
});

export type RegisterEventInput = z.infer<typeof registerEventSchema>;
