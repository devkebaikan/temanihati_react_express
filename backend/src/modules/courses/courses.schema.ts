import { z } from "zod";

export const enrollCourseSchema = z.object({
  paymentMethod: z.enum(["FREE", "STARS"]).default("FREE"),
});

export type EnrollCourseInput = z.infer<typeof enrollCourseSchema>;
