import { z } from "zod";

export const uploadProofSchema = z.object({
  paymentProofUrl: z.string().trim().url("URL bukti transfer tidak valid"),
});

export const verifyInvoiceSchema = z.object({
  status: z.enum(["PAID", "REJECTED", "CANCELLED"]),
  adminNote: z.string().trim().max(500).optional().nullable(),
});

export type UploadProofInput = z.infer<typeof uploadProofSchema>;
export type VerifyInvoiceInput = z.infer<typeof verifyInvoiceSchema>;
