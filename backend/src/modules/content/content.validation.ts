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
  facebookUrl: nullableUrl,
  tiktokUrl: nullableUrl,
  linktreeUrl: nullableUrl,
  websiteUrl: nullableUrl,
  historyText: z.string().max(10000).optional().nullable(),
  establishedYear: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
  ownerName: z.string().max(200).optional().nullable(),
  ownerTitle: z.string().max(200).optional().nullable(),
  ownerMessage: z.string().max(3000).optional().nullable(),
  ownerPhotoUrl: z.string().max(500).optional().nullable(),
});

export type ContentInput = z.infer<typeof contentSchema>;
