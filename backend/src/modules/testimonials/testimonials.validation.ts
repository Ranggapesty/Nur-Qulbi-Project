import { z } from "zod";

export const testimonialInputSchema = z.object({
  name: z.string().min(1).max(150),
  event: z.string().max(200).optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  message: z.string().min(1).max(3000),
  isPublished: z
    .union([z.boolean(), z.literal("true"), z.literal("false")])
    .optional()
    .transform((v) => (typeof v === "string" ? v === "true" : v ?? true)),
  sortOrder: z.coerce.number().int().optional(),
});

export type TestimonialInput = z.infer<typeof testimonialInputSchema>;
