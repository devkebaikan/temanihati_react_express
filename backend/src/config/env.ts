import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  FRONTEND_URL: z.string().default("http://localhost:5173"),
  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET minimal 16 karakter"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET minimal 16 karakter"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Konfigurasi .env tidak valid:", parsed.error.issues);
  process.exit(1);
}

export const env = parsed.data;
