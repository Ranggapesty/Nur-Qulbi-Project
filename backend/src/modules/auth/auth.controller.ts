import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { loginSchema } from "./auth.validation";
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
