import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const resetVerifySchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Reset code must be 6 digits"),
});

export type ResetVerifyInput = z.infer<typeof resetVerifySchema>;

export const resetConfirmSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Reset code must be 6 digits"),
  newPassword: z.string().min(8).max(200),
});

export type ResetConfirmInput = z.infer<typeof resetConfirmSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
