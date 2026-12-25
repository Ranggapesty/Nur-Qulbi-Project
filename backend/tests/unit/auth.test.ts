import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { MESSAGES } from "../../src/shared/constants";

const mocks = vi.hoisted(() => ({
  findAdmin: vi.fn(),
  comparePassword: vi.fn(),
}));

vi.mock("../../src/config/database", () => ({
  prisma: {
    admin: {
      findUnique: mocks.findAdmin,
    },
  },
}));

vi.mock("../../src/lib/bcrypt", () => ({
  comparePassword: mocks.comparePassword,
}));

import { login } from "../../src/modules/auth/auth.service";
import { requireAuth } from "../../src/middlewares/requireAuth";
import { signToken, verifyToken } from "../../src/lib/jwt";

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

describe("auth service", () => {
  beforeEach(() => {
    mocks.findAdmin.mockReset();
    mocks.comparePassword.mockReset();
  });

  it("logs in a valid admin and returns a verifiable token", async () => {
    mocks.findAdmin.mockResolvedValue({
      id: "admin-1",
      username: "admin",
      passwordHash: "stored-hash",
    });
    mocks.comparePassword.mockResolvedValue(true);

    const result = await login({ username: "admin", password: "plain-password" });

    expect(mocks.findAdmin).toHaveBeenCalledWith({ where: { username: "admin" } });
    expect(mocks.comparePassword).toHaveBeenCalledWith("plain-password", "stored-hash");
    expect(result.user).toEqual({ id: "admin-1", username: "admin" });
    expect(verifyToken(result.token)).toMatchObject({ id: "admin-1", username: "admin" });
  });

  it("rejects unknown admins without comparing passwords", async () => {
    mocks.findAdmin.mockResolvedValue(null);

    await expect(login({ username: "ghost", password: "secret" })).rejects.toMatchObject({
      statusCode: 401,
      message: MESSAGES.INVALID_CREDENTIALS,
    });
    expect(mocks.comparePassword).not.toHaveBeenCalled();
  });

  it("rejects an incorrect password", async () => {
    mocks.findAdmin.mockResolvedValue({
      id: "admin-1",
      username: "admin",
      passwordHash: "stored-hash",
    });
    mocks.comparePassword.mockResolvedValue(false);

    await expect(login({ username: "admin", password: "wrong" })).rejects.toMatchObject({
      statusCode: 401,
      message: MESSAGES.INVALID_CREDENTIALS,
    });
  });
});

describe("requireAuth middleware", () => {
  function run(headers: Record<string, string>) {
    const req = { headers } as unknown as Request;
    const res = createResponse();
    const next = vi.fn() as unknown as NextFunction;
    requireAuth(req, res as unknown as Response, next);
    return { req, res, next };
  }

  it("rejects missing or malformed authorization headers", () => {
    const missing = run({});
    expect(missing.res.status).toHaveBeenCalledWith(401);
    expect(missing.res.body).toEqual({ success: false, message: MESSAGES.UNAUTHORIZED });
    expect(missing.next).not.toHaveBeenCalled();

    const malformed = run({ authorization: "Basic abc" });
    expect(malformed.res.status).toHaveBeenCalledWith(401);
    expect(malformed.next).not.toHaveBeenCalled();
  });

  it("rejects invalid tokens", () => {
    const result = run({ authorization: "Bearer invalid" });
    expect(result.res.status).toHaveBeenCalledWith(401);
    expect(result.res.body).toEqual({ success: false, message: MESSAGES.UNAUTHORIZED });
    expect(result.next).not.toHaveBeenCalled();
  });

  it("attaches the decoded user and calls next for a valid token", () => {
    const token = signToken({ id: "admin-1", username: "admin" });
    const result = run({ authorization: `Bearer ${token}` });

    expect(result.res.status).not.toHaveBeenCalled();
    expect(result.req.user).toEqual({ id: "admin-1", username: "admin" });
    expect(result.next).toHaveBeenCalledOnce();
  });
});
