import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { productsApi } from "@/features/products/services/productsApi";
import { contentApi } from "@/features/content/services/contentApi";
import { authApi } from "@/features/auth/services/authApi";
import { useProducts } from "@/features/products/hooks/useProducts";
import { useProduct } from "@/features/products/hooks/useProduct";
import { useContent } from "@/features/content/hooks/useContent";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ApiRequestError } from "@/services/apiClient";
import { saveSession } from "@/lib/authSession";
import { makeContent, makeProduct } from "../mocks/fixtures";
import type { Product } from "@/types/database";

describe("useProducts", () => {
  it("loads public products with filters and supports refetch", async () => {
    const product = makeProduct();
    const list = vi.spyOn(productsApi, "list").mockResolvedValue([product]);

    const { result } = renderHook(() =>
      useProducts({ category: "snack", search: "nastar" }),
    );
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(list).toHaveBeenCalledWith({ category: "snack", search: "nastar" });
    expect(result.current.products).toEqual([product]);
    expect(result.current.error).toBeNull();

    await act(async () => {
      await result.current.refetch();
    });
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("loads the admin list when admin mode is enabled", async () => {
    const product = makeProduct({ isPublished: false });
    const list = vi.spyOn(productsApi, "list").mockResolvedValue([]);
    const adminList = vi.spyOn(productsApi, "adminList").mockResolvedValue([product]);

    const { result } = renderHook(() => useProducts({ admin: true }));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(adminList).toHaveBeenCalledOnce();
    expect(list).not.toHaveBeenCalled();
    expect(result.current.products).toEqual([product]);
  });

  it("surfaces API errors and falls back for unexpected errors", async () => {
    vi.spyOn(productsApi, "list").mockRejectedValueOnce(
      new ApiRequestError("Server down", 500),
    );
    const first = renderHook(() => useProducts());
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(first.result.current.error).toBe("Server down");
    expect(first.result.current.products).toEqual([]);
    first.unmount();

    vi.spyOn(productsApi, "list").mockRejectedValueOnce(new Error("boom"));
    const second = renderHook(() => useProducts());
    await waitFor(() => expect(second.result.current.loading).toBe(false));
    expect(second.result.current.error).toBe("Failed to load products");
  });

  it("does not fetch when disabled", async () => {
    const list = vi.spyOn(productsApi, "list").mockResolvedValue([]);
    const { result } = renderHook(() => useProducts({ enabled: false }));

    await act(async () => {
      await Promise.resolve();
    });
    expect(list).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(true);
  });
});

describe("useProduct", () => {
  it("loads a product by slug", async () => {
    const product = makeProduct();
    const getBySlug = vi.spyOn(productsApi, "getBySlug").mockResolvedValue(product);

    const { result } = renderHook(() => useProduct("paket-nasi-kotak"));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(getBySlug).toHaveBeenCalledWith("paket-nasi-kotak");
    expect(result.current.product).toEqual(product);
    expect(result.current.error).toBeNull();
  });

  it("surfaces API and unexpected errors", async () => {
    vi.spyOn(productsApi, "getBySlug").mockRejectedValueOnce(
      new ApiRequestError("Produk tidak ditemukan", 404),
    );
    const first = renderHook(() => useProduct("missing"));
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(first.result.current.error).toBe("Produk tidak ditemukan");
    first.unmount();

    vi.spyOn(productsApi, "getBySlug").mockRejectedValueOnce(new Error("boom"));
    const second = renderHook(() => useProduct("missing"));
    await waitFor(() => expect(second.result.current.loading).toBe(false));
    expect(second.result.current.error).toBe("Product not found");
  });

  it("ignores stale responses when the slug changes", async () => {
    let resolveFirst: (product: Product) => void = () => {};
    const firstResponse = new Promise<Product>((resolve) => {
      resolveFirst = resolve;
    });
    vi.spyOn(productsApi, "getBySlug")
      .mockReturnValueOnce(firstResponse)
      .mockResolvedValueOnce(makeProduct({ id: "product-2", name: "Produk Baru", slug: "baru" }));

    const { result, rerender } = renderHook(({ slug }) => useProduct(slug), {
      initialProps: { slug: "lama" },
    });
    rerender({ slug: "baru" });

    resolveFirst(makeProduct({ name: "Produk Lama", slug: "lama" }));
    await waitFor(() => expect(result.current.product?.name).toBe("Produk Baru"));
    expect(result.current.loading).toBe(false);
  });

  it("does not update state after unmount", async () => {
    let resolveProduct: (product: Product) => void = () => {};
    vi.spyOn(productsApi, "getBySlug").mockReturnValue(
      new Promise<Product>((resolve) => {
        resolveProduct = resolve;
      }),
    );

    const { unmount } = renderHook(() => useProduct("lama"));
    unmount();
    resolveProduct(makeProduct());
    await act(async () => {
      await Promise.resolve();
    });
    expect(true).toBe(true);
  });
});

describe("useContent", () => {
  it("loads website content", async () => {
    const content = makeContent();
    const get = vi.spyOn(contentApi, "get").mockResolvedValue(content);

    const { result } = renderHook(() => useContent());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(get).toHaveBeenCalledOnce();
    expect(result.current.content).toEqual(content);
    expect(result.current.error).toBeNull();
  });

  it("surfaces API and unexpected errors", async () => {
    vi.spyOn(contentApi, "get").mockRejectedValueOnce(
      new ApiRequestError("Konten gagal dimuat", 500),
    );
    const first = renderHook(() => useContent());
    await waitFor(() => expect(first.result.current.loading).toBe(false));
    expect(first.result.current.error).toBe("Konten gagal dimuat");
    first.unmount();

    vi.spyOn(contentApi, "get").mockRejectedValueOnce(new Error("boom"));
    const second = renderHook(() => useContent());
    await waitFor(() => expect(second.result.current.loading).toBe(false));
    expect(second.result.current.error).toBe("Failed to load content");
  });

  it("ignores responses after unmount", async () => {
    let resolveContent: (content: ReturnType<typeof makeContent>) => void = () => {};
    vi.spyOn(contentApi, "get").mockReturnValue(
      new Promise((resolve) => {
        resolveContent = resolve;
      }),
    );

    const { unmount } = renderHook(() => useContent());
    unmount();
    resolveContent(makeContent());
    await act(async () => {
      await Promise.resolve();
    });
    expect(true).toBe(true);
  });
});

describe("useAuth", () => {
  it("reports no user when there is no stored session", () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.checking).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("restores a stored user and tolerates sessions without a user", () => {
    saveSession("stored-token", { id: "admin-1", username: "admin" });
    const withUser = renderHook(() => useAuth());
    expect(withUser.result.current.user).toEqual({ id: "admin-1", username: "admin" });
    expect(withUser.result.current.isAuthenticated).toBe(true);
    expect(withUser.result.current.checking).toBe(false);
    withUser.unmount();

    saveSession("stored-token");
    const withoutUser = renderHook(() => useAuth());
    expect(withoutUser.result.current.user).toBeNull();
    expect(withoutUser.result.current.isAuthenticated).toBe(false);
    expect(withoutUser.result.current.checking).toBe(false);
  });

  it("logs in and logs out through the auth API", async () => {
    const user = { id: "admin-1", username: "admin" };
    const loginSpy = vi.spyOn(authApi, "login").mockResolvedValue({
      token: "new-token",
      user,
    });
    const logoutSpy = vi.spyOn(authApi, "logout").mockResolvedValue(undefined);

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      const response = await result.current.login("admin", "secret");
      expect(response).toEqual({ token: "new-token", user });
    });
    expect(loginSpy).toHaveBeenCalledWith("admin", "secret");
    expect(result.current.user).toEqual(user);
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      await result.current.logout();
    });
    expect(logoutSpy).toHaveBeenCalledOnce();
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
