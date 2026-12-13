import { z } from "zod";

export const timelineInputSchema = z.object({
  year: z.coerce.number().int().min(1900).max(2100),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
});

export type TimelineInput = z.infer<typeof timelineInputSchema>;
