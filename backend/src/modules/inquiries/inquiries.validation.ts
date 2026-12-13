import { z } from "zod";
import { INQUIRY_STATUSES } from "../../config/constants";

export const inquiryInputSchema = z.object({
  name: z.string().min(1).max(150),
  phone: z.string().min(6).max(30),
  productName: z.string().max(200).optional().nullable(),
  quantity: z.coerce.number().int().nonnegative().optional().nullable(),
  eventDate: z.string().max(100).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
  source: z.string().max(50).optional().nullable(),
  website: z.string().max(200).optional().nullable(),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
});

export const inquiryListQuerySchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
});
