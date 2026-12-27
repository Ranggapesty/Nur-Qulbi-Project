import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { env } from "../../src/config/env";
import { MESSAGES } from "../../src/shared/constants";

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  update: vi.fn(),
  comparePassword: vi.fn(),
  hashPassword: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
}));

vi.mock("../../src/config/database", () => ({
  prisma: { admin: { findFirst: mocks.findFirst, update: mocks.update } },
}));

vi.mock("../../src/lib/bcrypt", () => ({
  comparePassword: mocks.comparePassword,
  hashPassword: mocks.hashPassword,
}));

vi.mock("../../src/lib/mailer", () => ({
  isEmailResetConfigured: () => Boolean(env.SMTP_USER && env.SMTP_PASS),
  sendPasswordResetEmail: mocks.sendPasswordResetEmail,
}));

import {
  changePassword,
  confirmPasswordReset,
  requestPasswordReset,
  verifyPasswordResetCode,
} from "../../src/modules/auth/auth.service";
import { requireAuth } from "../../src/middlewares/requireAuth";
import { signToken } from "../../src/lib/jwt";
import {
  createResetCode,
  clearResetCode,
  isValidResetCode,
  verifyResetCode,
} from "../../src/lib/resetStore";

const ORIGINAL_SMTP = { user: env.SMTP_USER, pass: env.SMTP_PASS };

function createResponse() {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    status: vi.fn((code: number) => {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn((body: unknown) => {
      res.body = body;
      return res;
    }),
  };
  return res;
}

describe("password reset store", () => {
  beforeEach(() => clearResetCode());

  it("issues a 6-digit code that can only be used once", () => {
    const code = createResetCode();
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyResetCode(code)).toBe(true);
    expect(verifyResetCode(code)).toBe(false);
  });

  it("verifies the code without consuming it until the password is saved", () => {
    const code = createResetCode();
    expect(isValidResetCode(code)).toBe(true);
    expect(isValidResetCode(code)).toBe(true);
    expect(verifyResetCode(code)).toBe(true);
    expect(isValidResetCode(code)).toBe(false);
  });

  it("rejects wrong codes and locks the code after 5 failed attempts", () => {
    const code = createResetCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i += 1) {
      expect(verifyResetCode(wrong)).toBe(false);
    }
    expect(verifyResetCode(code)).toBe(false);
  });

  it("expires codes after 10 minutes", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    const code = createResetCode();
    now.mockReturnValue(1_000_000 + 10 * 60 * 1000 + 1);
    expect(verifyResetCode(code)).toBe(false);
    now.mockRestore();
  });
});

describe("password reset and change services", () => {
  beforeEach(() => {
    env.SMTP_USER = "admin@example.com";
    env.SMTP_PASS = "app-password";
    mocks.findFirst.mockReset();
    mocks.update.mockReset();
    mocks.comparePassword.mockReset();
    mocks.hashPassword.mockReset();
    mocks.sendPasswordResetEmail.mockReset();
    mocks.findFirst.mockResolvedValue({ id: "admin-1", username: "admin", passwordHash: "hash" });
    mocks.hashPassword.mockResolvedValue("new-hash");
    clearResetCode();
  });

  afterEach(() => {
    env.SMTP_USER = ORIGINAL_SMTP.user;
    env.SMTP_PASS = ORIGINAL_SMTP.pass;
    clearResetCode();
  });

  it("rejects reset requests when SMTP is not configured", async () => {
    env.SMTP_USER = undefined;
    await expect(requestPasswordReset()).rejects.toMatchObject({
      statusCode: 503,
      message: MESSAGES.RESET_EMAIL_NOT_CONFIGURED,
    });
    expect(mocks.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("sends the reset code by email and applies it once", async () => {
    mocks.sendPasswordResetEmail.mockResolvedValue(undefined);

    await expect(requestPasswordReset()).resolves.toEqual({ sent: true });
    const code = mocks.sendPasswordResetEmail.mock.calls[0][0] as string;
    expect(code).toMatch(/^\d{6}$/);

    const wrong = code === "000000" ? "111111" : "000000";
    await expect(verifyPasswordResetCode({ code: wrong })).rejects.toMatchObject({
      statusCode: 400,
      message: MESSAGES.INVALID_RESET_CODE,
    });
    await expect(verifyPasswordResetCode({ code })).resolves.toEqual({ valid: true });

    const oldToken = signToken({ id: "admin-1", username: "admin" });
    await expect(confirmPasswordReset({ code, newPassword: "new-password-123" })).resolves.toEqual({
      reset: true,
    });
    expect(mocks.hashPassword).toHaveBeenCalledWith("new-password-123");
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: "admin-1" },
      data: { passwordHash: "new-hash" },
    });

    const res = createResponse();
    const next = vi.fn() as unknown as NextFunction;
    requireAuth({ headers: { authorization: `Bearer ${oldToken}` } } as unknown as Request,
      res as unknown as Response, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();

    await expect(confirmPasswordReset({ code, newPassword: "another-password" })).rejects.toMatchObject({
      statusCode: 400,
      message: MESSAGES.INVALID_RESET_CODE,
    });
  });

  it("clears the code when email delivery fails", async () => {
    mocks.sendPasswordResetEmail.mockRejectedValue(new Error("SMTP down"));
    await expect(requestPasswordReset()).rejects.toMatchObject({
      statusCode: 500,
      message: MESSAGES.RESET_EMAIL_FAILED,
    });
    expect(verifyResetCode("123456")).toBe(false);
  });

  it("requires the current password to change it", async () => {
    mocks.comparePassword.mockResolvedValue(false);
    await expect(
      changePassword({ currentPassword: "wrong", newPassword: "new-password-123" })
    ).rejects.toMatchObject({ statusCode: 401, message: MESSAGES.INVALID_CURRENT_PASSWORD });
    expect(mocks.update).not.toHaveBeenCalled();

    mocks.comparePassword.mockResolvedValue(true);
    await expect(
      changePassword({ currentPassword: "admin123", newPassword: "new-password-123" })
    ).resolves.toEqual({ changed: true });
    expect(mocks.update).toHaveBeenCalledOnce();
  });

  it("rejects verification and confirmation when no reset code is active", async () => {
    clearResetCode();

    await expect(verifyPasswordResetCode({ code: "123456" })).rejects.toMatchObject({
      statusCode: 400,
      message: MESSAGES.INVALID_RESET_CODE,
    });
    await expect(
      confirmPasswordReset({ code: "123456", newPassword: "new-password-123" }),
    ).rejects.toMatchObject({ statusCode: 400, message: MESSAGES.INVALID_RESET_CODE });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("returns 404 when the admin account is missing during reset or password change", async () => {
    const code = createResetCode();
    mocks.findFirst.mockResolvedValue(null);

    await expect(
      confirmPasswordReset({ code, newPassword: "new-password-123" }),
    ).rejects.toMatchObject({ statusCode: 404, message: "Admin account not found" });
    await expect(
      changePassword({ currentPassword: "admin123", newPassword: "new-password-123" }),
    ).rejects.toMatchObject({ statusCode: 404, message: "Admin account not found" });
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.comparePassword).not.toHaveBeenCalled();
  });
});
