import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../../src/shared/utils/ApiError";

const loggerMock = vi.hoisted(() => ({
  error: vi.fn(),
}));

vi.mock("../../src/lib/logger", () => ({
  logger: loggerMock,
}));

import { errorHandler, notFoundHandler } from "../../src/middlewares/errorHandler";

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

function callHandler(err: unknown) {
  const req = { method: "GET", originalUrl: "/api/products" } as Request;
  const res = createResponse();
  const next = vi.fn() as unknown as NextFunction;
  errorHandler(err, req, res as unknown as Response, next);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("notFoundHandler", () => {
  it("returns a 404 with the request method and URL", () => {
    const res = createResponse();
    notFoundHandler(
      { method: "GET", originalUrl: "/api/missing" } as Request,
      res as unknown as Response,
    );
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.body).toEqual({
      success: false,
      message: "Route not found: GET /api/missing",
    });
  });
});

describe("errorHandler", () => {
  it("serializes ApiError responses including details", () => {
    const res = callHandler(ApiError.badRequest("Invalid product", { field: "name" }));
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.body).toEqual({
      success: false,
      message: "Invalid product",
      details: { field: "name" },
    });
    expect(loggerMock.error).not.toHaveBeenCalled();
  });

  it("maps Prisma unique and not-found errors", () => {
    const conflict = callHandler({ code: "P2002" });
    expect(conflict.status).toHaveBeenCalledWith(409);
    expect(conflict.body).toEqual({
      success: false,
      message: "A record with the same unique value already exists",
    });

    const missing = callHandler({ code: "P2025" });
    expect(missing.status).toHaveBeenCalledWith(404);
    expect(missing.body).toEqual({ success: false, message: "Record not found" });
  });

  it("maps Multer file size errors", () => {
    const res = callHandler({ code: "LIMIT_FILE_SIZE" });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.body).toEqual({
      success: false,
      message: "Image must be smaller than 5MB",
    });
  });

  it("logs and hides unexpected errors behind a 500 response", () => {
    const error = new Error("secret failure");
    const res = callHandler(error);

    expect(loggerMock.error).toHaveBeenCalledWith("Unhandled error", {
      message: "secret failure",
      stack: error.stack,
      path: "GET /api/products",
    });
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.body).toEqual({ success: false, message: "Internal server error" });
  });

  it("handles non-Error values without leaking internals", () => {
    const res = callHandler("unexpected string");
    expect(loggerMock.error).toHaveBeenCalledWith("Unhandled error", {
      message: "unexpected string",
      stack: undefined,
      path: "GET /api/products",
    });
    expect(res.status).toHaveBeenCalledWith(500);
  });
});
