import { ArticleStatus } from "@prisma/client";
import { z } from "zod";

export const createArticleSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(160),
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter")
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .optional(),
  excerpt: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter")
    .max(300, "Ringkasan maksimal 300 karakter"),
  content: z
    .string()
    .trim()
    .min(50, "Isi artikel minimal 50 karakter")
    .max(30000),
  coverUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
      "URL atau path gambar tidak valid",
    )
    .optional()
    .nullable(),
  tags: z.array(z.string().trim().max(40)).max(6).default([]),
  status: z
    .enum([ArticleStatus.DRAFT, ArticleStatus.IN_REVIEW])
    .default(ArticleStatus.DRAFT),
});

export const updateArticleSchema = createArticleSchema.partial();

export const reviewArticleSchema = z.object({
  decision: z.enum([ArticleStatus.PUBLISHED, ArticleStatus.NEEDS_REVISION]),
  reviewerNote: z.string().trim().max(500).optional().nullable(),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type ReviewArticleInput = z.infer<typeof reviewArticleSchema>;
