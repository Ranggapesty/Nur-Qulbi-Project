import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import {
  changePasswordSchema,
  loginSchema,
  resetConfirmSchema,
  resetVerifySchema,
} from "./auth.validation";
import * as authService from "./auth.service";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Username and password are required", parsed.error.flatten());
  }

  const result = await authService.login(parsed.data);
  sendSuccess(res, result, "Login successful");
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, { loggedOut: true }, "Logout successful");
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, { user: req.user });
});

export const requestReset = asyncHandler(async (_req: Request, res: Response) => {
  const result = await authService.requestPasswordReset();
  sendSuccess(
    res,
    result,
    "If email delivery is configured, a reset code has been sent"
  );
});

export const verifyReset = asyncHandler(async (req: Request, res: Response) => {
  const parsed = resetVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Reset code must be 6 digits", parsed.error.flatten());
  }

  const result = await authService.verifyPasswordResetCode(parsed.data);
  sendSuccess(res, result, "Reset code verified");
});

export const confirmReset = asyncHandler(async (req: Request, res: Response) => {
  const parsed = resetConfirmSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid reset code or password", parsed.error.flatten());
  }

  const result = await authService.confirmPasswordReset(parsed.data);
  sendSuccess(res, result, "Password reset successful");
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid password input", parsed.error.flatten());
  }

  const result = await authService.changePassword(parsed.data);
  sendSuccess(res, result, "Password changed successfully");
});
