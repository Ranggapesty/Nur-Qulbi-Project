import { z } from "zod";

export const galleryInputSchema = z.object({
  caption: z.string().max(500).optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
});

export type GalleryInput = z.infer<typeof galleryInputSchema>;
