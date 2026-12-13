import { z } from "zod";

export const faqInputSchema = z.object({
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(3000),
  sortOrder: z.coerce.number().int().optional(),
});

export type FaqInput = z.infer<typeof faqInputSchema>;
