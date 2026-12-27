import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";
import { makeProduct } from "../mocks/fixtures";

const routerMock = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
const productsApiMock = vi.hoisted(() => ({
  adminList: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

vi.mock("@/features/products/services/productsApi", () => ({
  productsApi: productsApiMock,
}));

vi.mock("@/components/organisms/ProductForm", () => ({
  ProductForm: ({
    initial,
    onSubmit,
    onCancel,
  }: {
    initial?: { name: string };
    onSubmit: (data: {
      name: string;
      category: string;
      price: string;
      description: string;
      minOrder: string;
      isPublished: boolean;
    }) => void;
    onCancel?: () => void;
  }) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          name: initial?.name ?? "Produk Baru",
          category: "snack",
          price: "15000",
          description: "",
          minOrder: "",
          isPublished: true,
        });
      }}
    >
      <button type="submit">mock-save-product</button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          mock-cancel-product
        </button>
      )}
    </form>
  ),
}));

import NewProductPage from "@/app/(admin)/dashboard/products/new/page";
import EditProductPage from "@/app/(admin)/dashboard/products/[id]/edit/page";

const product = makeProduct({ id: "product-1", name: "Paket Nasi Kotak" });

describe("NewProductPage", () => {
  beforeEach(() => {
    routerMock.push.mockReset();
    productsApiMock.create.mockReset();
    productsApiMock.update.mockReset();
  });

  it("creates a product and navigates back to the list", async () => {
    const user = userEvent.setup();
    productsApiMock.create.mockResolvedValue(makeProduct({ id: "new-product" }));
    render(<NewProductPage />);

    await user.click(screen.getByRole("button", { name: "mock-save-product" }));
    await waitFor(() => expect(productsApiMock.create).toHaveBeenCalledOnce());
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard/products");
  });

  it("shows an API error and remains on the form when creation fails", async () => {
    const user = userEvent.setup();
    productsApiMock.create.mockRejectedValue(new ApiRequestError("Nama produk wajib diisi", 400));
    render(<NewProductPage />);

    await user.click(screen.getByRole("button", { name: "mock-save-product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nama produk wajib diisi");
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("navigates back when cancelled", async () => {
    const user = userEvent.setup();
    render(<NewProductPage />);

    await user.click(screen.getByRole("button", { name: "mock-cancel-product" }));
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard/products");
  });
});

describe("EditProductPage", () => {
  beforeEach(() => {
    routerMock.push.mockReset();
    productsApiMock.adminList.mockReset();
    productsApiMock.update.mockReset();
  });

  it("loads the matching product, updates it, and navigates back", async () => {
    const user = userEvent.setup();
    productsApiMock.adminList.mockResolvedValue([product]);
    productsApiMock.update.mockResolvedValue(product);
    render(<EditProductPage params={{ id: "product-1" }} />);

    expect(screen.getByRole("status", { name: "Memuat produk" })).toBeInTheDocument();
    expect(await screen.findByText("Edit Produk")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "mock-save-product" }));

    await waitFor(() =>
      expect(productsApiMock.update).toHaveBeenCalledWith("product-1", expect.any(Object)),
    );
    expect(routerMock.push).toHaveBeenCalledWith("/dashboard/products");
  });

  it("shows an API error when loading fails", async () => {
    productsApiMock.adminList.mockRejectedValue(new Error("Tidak dapat terhubung"));
    render(<EditProductPage params={{ id: "product-1" }} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Tidak dapat terhubung");
  });

  it("shows a not-found state when the product is missing", async () => {
    productsApiMock.adminList.mockResolvedValue([]);
    render(<EditProductPage params={{ id: "missing" }} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Produk tidak ditemukan");
  });

  it("shows an API error when updating fails", async () => {
    const user = userEvent.setup();
    productsApiMock.adminList.mockResolvedValue([product]);
    productsApiMock.update.mockRejectedValue(new ApiRequestError("Gagal menyimpan", 500));
    render(<EditProductPage params={{ id: "product-1" }} />);

    expect(await screen.findByText("Edit Produk")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "mock-save-product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal menyimpan");
    expect(routerMock.push).not.toHaveBeenCalled();
  });
});
