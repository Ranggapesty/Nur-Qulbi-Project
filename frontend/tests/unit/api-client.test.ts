import { afterEach, describe, expect, it, vi } from "vitest";
import { http as mswHttp, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { API_BASE, makeContent, makeProduct } from "../mocks/fixtures";
import {
  API_URL,
  ApiRequestError,
  UPLOAD_TIMEOUT_MS,
  apiClient,
  http,
} from "@/services/apiClient";
import { clearSession, saveSession } from "@/lib/authSession";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";
import type { Product } from "@/types/database";

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("apiClient configuration", () => {
  it("exposes the configured base URL and upload timeout", () => {
    expect(API_URL).toBe("http://localhost:4000");
    expect(UPLOAD_TIMEOUT_MS).toBe(60_000);
    expect(apiClient.defaults.baseURL).toBe(`${API_BASE}`);
    expect(apiClient.defaults.timeout).toBe(15_000);
  });
});

describe("http helpers", () => {
  it("unwraps successful GET responses and forwards query params", async () => {
    const product = makeProduct({ category: "snack" });
    server.use(
      mswHttp.get(`${API_BASE}/products`, ({ request }) => {
        const category = new URL(request.url).searchParams.get("category");
        if (category !== "snack") {
          return HttpResponse.json({ success: false, message: "Unexpected query" }, { status: 400 });
        }
        return HttpResponse.json({ success: true, data: [product] });
      }),
    );

    const result = await http.get<Product[]>("/products", { params: { category: "snack" } });
    expect(result).toEqual([product]);
  });

  it("adds the stored bearer token and omits it when no session exists", async () => {
    const seen: Array<string | null> = [];
    server.use(
      mswHttp.get(`${API_BASE}/auth/me`, ({ request }) => {
        seen.push(request.headers.get("authorization"));
        return HttpResponse.json({
          success: true,
          data: { user: { id: "admin-1", username: "admin" } },
        });
      }),
    );

    saveSession("session-token", { id: "admin-1", username: "admin" });
    await http.get("/auth/me");
    clearSession();
    await http.get("/auth/me");

    expect(seen).toEqual(["Bearer session-token", null]);
  });

  it("supports POST, PUT, PATCH, and DELETE responses", async () => {
    server.use(
      mswHttp.post(`${API_BASE}/products`, async ({ request }) => {
        expect(await request.json()).toEqual({ name: "Paket" });
        return HttpResponse.json({ success: true, data: { id: "new-product" } }, { status: 201 });
      }),
      mswHttp.put(`${API_BASE}/products/p1`, async ({ request }) => {
        expect(await request.json()).toEqual({ name: "Paket Baru" });
        return HttpResponse.json({ success: true, data: { id: "p1" } });
      }),
      mswHttp.patch(`${API_BASE}/content`, async ({ request }) => {
        expect(await request.json()).toEqual({ businessName: "Baru" });
        return HttpResponse.json({ success: true, data: makeContent({ businessName: "Baru" }) });
      }),
      mswHttp.delete(`${API_BASE}/products/p1`, () => new HttpResponse(null, { status: 204 })),
    );

    await expect(http.post("/products", { name: "Paket" })).resolves.toEqual({
      id: "new-product",
    });
    await expect(http.put("/products/p1", { name: "Paket Baru" })).resolves.toEqual({ id: "p1" });
    await expect(http.patch("/content", { businessName: "Baru" })).resolves.toMatchObject({
      businessName: "Baru",
    });
    await expect(http.delete("/products/p1")).resolves.toBeUndefined();
  });

  it("throws ApiRequestError for an unsuccessful envelope with no message", async () => {
    server.use(
      mswHttp.get(`${API_BASE}/legacy`, () =>
        HttpResponse.json({ success: false, details: { code: "E_LEGACY" } }),
      ),
    );

    await expect(http.get("/legacy")).rejects.toMatchObject({
      message: "Request failed",
      status: 400,
      details: { code: "E_LEGACY" },
    });
  });

  it("surfaces the API error message, status, and details for failed requests", async () => {
    server.use(
      mswHttp.post(`${API_BASE}/products`, () =>
        HttpResponse.json(
          {
            success: false,
            message: "Nama wajib diisi",
            details: { name: ["Required"] },
          },
          { status: 400 },
        ),
      ),
    );

    try {
      await http.post("/products", {});
      throw new Error("Expected request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiRequestError);
      expect(error).toMatchObject({
        message: "Nama wajib diisi",
        status: 400,
        details: { name: ["Required"] },
      });
    }
  });

  it("converts network failures into a 500 ApiRequestError", async () => {
    server.use(mswHttp.get(`${API_BASE}/network`, () => HttpResponse.error()));

    try {
      await http.get("/network");
      throw new Error("Expected request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiRequestError);
      expect(error).toMatchObject({ status: 500 });
      expect((error as ApiRequestError).message.length).toBeGreaterThan(0);
    }
  });

  it("converts request timeouts into a 500 ApiRequestError", async () => {
    const timeoutError = Object.assign(new Error("timeout of 10ms exceeded"), {
      isAxiosError: true,
      code: "ECONNABORTED",
    });
    const getSpy = vi.spyOn(apiClient, "get").mockRejectedValueOnce(timeoutError);

    try {
      await http.get("/slow", { timeout: 10 });
      throw new Error("Expected request to time out");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiRequestError);
      expect(error).toMatchObject({ status: 500 });
      expect((error as ApiRequestError).message.toLowerCase()).toContain("timeout");
    }
    expect(getSpy).toHaveBeenCalledWith("/slow", { timeout: 10 });
  });
});

describe("401 response interceptor", () => {
  it("does not clear a session for a failed login request", async () => {
    saveSession("keep-token", { id: "admin-1", username: "admin" });
    server.use(
      mswHttp.post(`${API_BASE}/auth/login`, () =>
        HttpResponse.json(
          { success: false, message: "Invalid credentials" },
          { status: 401 },
        ),
      ),
    );

    await expect(http.post("/auth/login", { username: "x", password: "y" })).rejects.toMatchObject({
      status: 401,
      message: "Invalid credentials",
    });
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).not.toBeNull();
  });

  it("clears the session and redirects for non-login 401 responses", async () => {
    saveSession("expired-token", { id: "admin-1", username: "admin" });
    const assign = vi.fn();
    vi.stubGlobal("location", { pathname: "/dashboard", assign });

    server.use(
      mswHttp.get(`${API_BASE}/products/admin/list`, () =>
        HttpResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }),
      ),
    );

    await expect(http.get("/products/admin/list")).rejects.toMatchObject({
      status: 401,
      message: "Unauthorized",
    });
    expect(assign).toHaveBeenCalledWith("/login");
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("clears the session without redirecting when already on the login page", async () => {
    window.history.pushState({}, "", "/login");
    saveSession("expired-token", { id: "admin-1", username: "admin" });
    const assign = vi.fn();
    vi.stubGlobal("location", { pathname: "/login", assign });

    server.use(
      mswHttp.get(`${API_BASE}/products/admin/list`, () =>
        HttpResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }),
      ),
    );

    await expect(http.get("/products/admin/list")).rejects.toMatchObject({ status: 401 });
    expect(assign).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });
});
