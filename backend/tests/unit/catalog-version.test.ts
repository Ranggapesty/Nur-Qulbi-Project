import { EventEmitter } from "node:events";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextFunction, Request, Response } from "express";
import {
  bumpCatalogUpdatedAt,
  getCatalogUpdatedAt,
} from "../../src/modules/products/catalogVersion";
import { catalogVersionBump } from "../../src/middlewares/catalogVersionBump";

function createResponse(statusCode = 200) {
  const res = new EventEmitter() as EventEmitter & { statusCode: number };
  res.statusCode = statusCode;
  return res;
}

function run(method: string, path: string, statusCode: number) {
  const req = { method, path } as Request;
  const res = createResponse(statusCode);
  const next = vi.fn() as unknown as NextFunction;
  catalogVersionBump(req, res as unknown as Response, next);
  return { res, next };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("catalog version", () => {
  it("returns the current timestamp and bumps it on mutation", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(10_000);
    const before = getCatalogUpdatedAt();
    expect(before).toBeGreaterThan(10_000);

    expect(bumpCatalogUpdatedAt()).toBe(10_000);
    expect(getCatalogUpdatedAt()).toBe(10_000);

    now.mockReturnValue(20_000);
    expect(bumpCatalogUpdatedAt()).toBe(20_000);
    expect(getCatalogUpdatedAt()).toBe(20_000);
  });
});

describe("catalogVersionBump middleware", () => {
  it("bumps only after a successful mutation finishes", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(30_000);
    const before = getCatalogUpdatedAt();
    const { res, next } = run("POST", "/api/products", 201);

    expect(next).toHaveBeenCalledOnce();
    expect(getCatalogUpdatedAt()).toBe(before);

    res.emit("finish");
    expect(getCatalogUpdatedAt()).toBe(30_000);

    now.mockReturnValue(40_000);
    const failed = run("PUT", "/api/products/p1", 400);
    failed.res.emit("finish");
    expect(getCatalogUpdatedAt()).toBe(30_000);

    now.mockReturnValue(50_000);
    const serverError = run("DELETE", "/api/products/p1", 500);
    serverError.res.emit("finish");
    expect(getCatalogUpdatedAt()).toBe(30_000);
  });

  it("ignores read methods and excluded authentication/inquiry mutations", () => {
    vi.spyOn(Date, "now").mockReturnValue(60_000);
    const before = getCatalogUpdatedAt();

    const cases: Array<[string, string]> = [
      ["GET", "/api/products"],
      ["HEAD", "/api/content"],
      ["POST", "/api/auth/login"],
      ["POST", "/api/auth/logout"],
      ["POST", "/api/inquiries"],
    ];

    for (const [method, path] of cases) {
      const { res, next } = run(method, path, 200);
      res.emit("finish");
      expect(next).toHaveBeenCalledOnce();
    }

    expect(getCatalogUpdatedAt()).toBe(before);
    expect(getCatalogUpdatedAt()).not.toBe(60_000);
  });

  it("does not bump when the response never finishes", () => {
    vi.spyOn(Date, "now").mockReturnValue(70_000);
    const before = getCatalogUpdatedAt();
    run("PATCH", "/api/faqs/1", 200);
    expect(getCatalogUpdatedAt()).toBe(before);
  });
});
