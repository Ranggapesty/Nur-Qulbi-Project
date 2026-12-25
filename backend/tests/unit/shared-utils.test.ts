import { describe, expect, it, vi } from "vitest";
import type { Response } from "express";
import { ApiError } from "../../src/shared/utils/ApiError";
import { sendCreated, sendError, sendNoContent, sendSuccess } from "../../src/shared/utils/response";
import { slugify, uniqueSlug } from "../../src/shared/utils/slugify";

function createResponse() {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    sent: false,
    status: vi.fn((code: number) => {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn((body: unknown) => {
      res.body = body;
      return res;
    }),
    send: vi.fn(() => {
      res.sent = true;
      return res;
    }),
  };
  return res;
}

describe("slug utilities", () => {
  it("slugifies names, removes apostrophes, and trims separators", () => {
    expect(slugify("Paket Nasi Kotak Spesial!")).toBe("paket-nasi-kotak-spesial");
    expect(slugify("Nur'Qulbi Catering")).toBe("nurqulbi-catering");
    expect(slugify("  --Kue Kering--  ")).toBe("kue-kering");
    expect(slugify("!!!")).toBe("");
    expect(slugify("a".repeat(120))).toHaveLength(80);
  });

  it("builds unique slugs with an optional suffix", () => {
    expect(uniqueSlug("Paket Nasi", "Baru")).toBe("paket-nasi-baru");
    expect(uniqueSlug("Paket Nasi", "")).toBe("paket-nasi");
  });
});

describe("ApiError", () => {
  it("creates errors with the correct status and optional details", () => {
    const badRequest = ApiError.badRequest("Invalid", { field: "name" });
    expect(badRequest).toBeInstanceOf(Error);
    expect(badRequest).toBeInstanceOf(ApiError);
    expect(badRequest).toMatchObject({
      statusCode: 400,
      message: "Invalid",
      details: { field: "name" },
    });
    expect(ApiError.unauthorized().statusCode).toBe(401);
    expect(ApiError.forbidden().statusCode).toBe(403);
    expect(ApiError.notFound().statusCode).toBe(404);
    expect(ApiError.conflict().statusCode).toBe(409);
    expect(ApiError.internal().statusCode).toBe(500);
  });
});

describe("response helpers", () => {
  it("sends success responses and optional messages", () => {
    const res = createResponse();
    sendSuccess(res as unknown as Response, { ok: true });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.body).toEqual({ success: true, data: { ok: true } });

    sendSuccess(res as unknown as Response, { ok: true }, "Saved", 202);
    expect(res.status).toHaveBeenLastCalledWith(202);
    expect(res.body).toEqual({ success: true, data: { ok: true }, message: "Saved" });
  });

  it("sends created, no-content, and error responses", () => {
    const created = createResponse();
    sendCreated(created as unknown as Response, { id: "1" }, "Created");
    expect(created.status).toHaveBeenLastCalledWith(201);
    expect(created.body).toEqual({ success: true, data: { id: "1" }, message: "Created" });

    const noContent = createResponse();
    sendNoContent(noContent as unknown as Response);
    expect(noContent.status).toHaveBeenLastCalledWith(204);
    expect(noContent.sent).toBe(true);

    const error = createResponse();
    sendError(error as unknown as Response, "Nope", 422, { field: "x" });
    expect(error.status).toHaveBeenLastCalledWith(422);
    expect(error.body).toEqual({ success: false, message: "Nope", details: { field: "x" } });

    const plainError = createResponse();
    sendError(plainError as unknown as Response, "Server error");
    expect(plainError.status).toHaveBeenLastCalledWith(500);
    expect(plainError.body).toEqual({ success: false, message: "Server error" });
  });
});
