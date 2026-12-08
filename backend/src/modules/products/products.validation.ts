import { z } from "zod";
import { PRODUCT_CATEGORIES } from "../../config/constants";

export const productInputSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(PRODUCT_CATEGORIES).optional().nullable(),
  price: z.coerce.number().nonnegative().optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  minOrder: z.coerce.number().int().nonnegative().optional().nullable(),
  calories: z.coerce.number().int().nonnegative().optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
  isPublished: z
    .union([z.boolean(), z.literal("true"), z.literal("false")])
    .optional()
    .transform((v) => (typeof v === "string" ? v === "true" : v ?? true)),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const productListQuerySchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  search: z.string().max(200).optional(),
});

export const CATEGORIES = PRODUCT_CATEGORIES;
