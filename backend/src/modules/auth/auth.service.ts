import { prisma } from "../../config/database";
import { comparePassword, hashPassword } from "../../lib/bcrypt";
import { rotateTokenEpoch, signToken } from "../../lib/jwt";
import { logger } from "../../lib/logger";
import { isEmailResetConfigured, sendPasswordResetEmail } from "../../lib/mailer";
import { clearResetCode, createResetCode, isValidResetCode, verifyResetCode } from "../../lib/resetStore";
import { MESSAGES } from "../../shared/constants";
import { ApiError } from "../../shared/utils/ApiError";
import {
  ChangePasswordInput,
  LoginInput,
  ResetConfirmInput,
  ResetVerifyInput,
} from "./auth.validation";

export interface AuthResult {
  token: string;
  user: { id: string; username: string };
}

async function saveNewPassword(newPassword: string, adminId: string): Promise<void> {
  await prisma.admin.update({
    where: { id: adminId },
    data: { passwordHash: await hashPassword(newPassword) },
  });
  rotateTokenEpoch();
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const admin = await prisma.admin.findUnique({ where: { username: input.username } });

  if (!admin || !(await comparePassword(input.password, admin.passwordHash))) {
    throw ApiError.unauthorized(MESSAGES.INVALID_CREDENTIALS);
  }

  const user = { id: admin.id, username: admin.username };
  return { token: signToken(user), user };
}

export async function requestPasswordReset(): Promise<{ sent: true }> {
  if (!isEmailResetConfigured()) {
    throw ApiError.serviceUnavailable(MESSAGES.RESET_EMAIL_NOT_CONFIGURED);
  }

  const code = createResetCode();
  try {
    await sendPasswordResetEmail(code);
  } catch (err) {
    clearResetCode();
    logger.error("Failed to send password reset email", err);
    throw ApiError.internal(MESSAGES.RESET_EMAIL_FAILED);
  }

  return { sent: true };
}

export async function verifyPasswordResetCode(input: ResetVerifyInput): Promise<{ valid: true }> {
  if (!isValidResetCode(input.code)) {
    throw ApiError.badRequest(MESSAGES.INVALID_RESET_CODE);
  }

  return { valid: true };
}

export async function confirmPasswordReset(input: ResetConfirmInput): Promise<{ reset: true }> {
  if (!verifyResetCode(input.code)) {
    throw ApiError.badRequest(MESSAGES.INVALID_RESET_CODE);
  }

  const admin = await prisma.admin.findFirst();
  if (!admin) throw ApiError.notFound("Admin account not found");

  await saveNewPassword(input.newPassword, admin.id);
  return { reset: true };
}

export async function changePassword(input: ChangePasswordInput): Promise<{ changed: true }> {
  const admin = await prisma.admin.findFirst();
  if (!admin) throw ApiError.notFound("Admin account not found");

  if (!(await comparePassword(input.currentPassword, admin.passwordHash))) {
    throw ApiError.unauthorized(MESSAGES.INVALID_CURRENT_PASSWORD);
  }

  await saveNewPassword(input.newPassword, admin.id);
  return { changed: true };
}
