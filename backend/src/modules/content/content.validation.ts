import { z } from "zod";

const nullableUrl = z
  .string()
  .url()
  .max(500)
  .optional()
  .nullable()
  .or(z.literal(""));

export const contentSchema = z.object({
  businessName: z.string().min(1).max(200).optional(),
  tagline: z.string().max(300).optional().nullable(),
  aboutText: z.string().max(5000).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  operatingHours: z.string().max(300).optional().nullable(),
  whatsappNumber: z.string().max(30).optional().nullable(),
  mapsUrl: nullableUrl,
  instagramUrl: nullableUrl,
  tiktokUrl: nullableUrl,
  linktreeUrl: nullableUrl,
  websiteUrl: nullableUrl,
});

export type ContentInput = z.infer<typeof contentSchema>;
