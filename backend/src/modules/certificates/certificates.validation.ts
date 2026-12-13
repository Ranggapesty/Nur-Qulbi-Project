import { z } from "zod";

export const certificateInputSchema = z.object({
  title: z.string().min(1).max(200),
  issuer: z.string().max(200).optional().nullable(),
  issuedYear: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
});

export type CertificateInput = z.infer<typeof certificateInputSchema>;
