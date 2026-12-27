import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";
import { makeProduct } from "../mocks/fixtures";

const productsHookMock = vi.hoisted(() => vi.fn());
const productsApiMock = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/features/products/hooks/useProducts", () => ({
  useProducts: productsHookMock,
}));

vi.mock("@/features/products/services/productsApi", () => ({
  productsApi: productsApiMock,
}));

vi.mock("@/components/organisms/ProductForm", () => ({
  ProductForm: ({
    initial,
    onSubmit,
  }: {
    initial?: { name: string };
    onSubmit: (data: {
      name: string;
      category: string;
      description: string;
      minOrder: string;
      isPublished: boolean;
    }) => void;
  }) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          name: initial?.name ?? "Produk Baru",
          category: "snack",
          description: "Deskripsi",
          minOrder: "5",
          isPublished: true,
        });
      }}
    >
      <span>{initial ? "edit-form" : "create-form"}</span>
      <button type="submit">mock-save-product</button>
    </form>
  ),
}));

import AdminProductsPage from "@/app/(admin)/dashboard/products/page";

const published = makeProduct({
  id: "product-1",
  name: "Paket Nasi Kotak",
  slug: "paket-nasi-kotak",
  category: "catering",
  price: 25000,
  isPublished: true,
});
const draft = makeProduct({
  id: "product-2",
  name: "Kue Nastar",
  slug: "kue-nastar",
  category: "snack",
  price: 45000,
  isPublished: false,
});

function mockProducts(overrides: {
  products?: typeof published[];
  loading?: boolean;
  error?: string | null;
} = {}) {
  const refetch = vi.fn().mockResolvedValue(undefined);
  productsHookMock.mockReturnValue({
    products: [published, draft],
    loading: false,
    error: null,
    refetch,
    ...overrides,
  });
  return refetch;
}

describe("AdminProductsPage", () => {
  beforeEach(() => {
    productsHookMock.mockReset();
    productsApiMock.create.mockReset();
    productsApiMock.update.mockReset();
    productsApiMock.remove.mockReset();
  });

  it("renders product rows with category and publication status without price", () => {
    mockProducts();
    render(<AdminProductsPage />);

    expect(screen.getByText("Paket Nasi Kotak")).toBeInTheDocument();
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
    expect(screen.getByText("Tayang")).toBeInTheDocument();
    expect(screen.getByText("Draf")).toBeInTheDocument();
    expect(screen.getByText("Catering")).toBeInTheDocument();
    expect(screen.getByText("Snack")).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Harga" })).toBeNull();
    expect(screen.queryByText(/25\.000/)).toBeNull();
    expect(screen.queryByText(/45\.000/)).toBeNull();
  });

  it("shows loading, error, and empty states", () => {
    mockProducts({ loading: true, products: [] });
    const { rerender } = render(<AdminProductsPage />);
    expect(screen.getByRole("status", { name: "Memuat produk" })).toBeInTheDocument();

    mockProducts({ error: "Katalog gagal dimuat", products: [] });
    rerender(<AdminProductsPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("Katalog gagal dimuat");

    mockProducts({ products: [] });
    rerender(<AdminProductsPage />);
    expect(screen.getByText("Belum ada produk")).toBeInTheDocument();
  });

  it("creates a product, refetches the list, closes the modal, and shows a notice", async () => {
    const user = userEvent.setup();
    const refetch = mockProducts();
    productsApiMock.create.mockResolvedValue(makeProduct({ id: "new-product" }));
    render(<AdminProductsPage />);

    await user.click(screen.getByRole("button", { name: /Tambah produk/ }));
    expect(screen.getByRole("dialog", { name: "Tambah produk" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "mock-save-product" }));

    await waitFor(() =>
      expect(productsApiMock.create).toHaveBeenCalledWith({
        name: "Produk Baru",
        category: "snack",
        description: "Deskripsi",
        minOrder: "5",
        isPublished: true,
      }),
    );
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Produk ditambahkan.");
    expect(screen.queryByRole("dialog", { name: "Tambah produk" })).toBeNull();
  });

  it("keeps the create modal open and shows the API error", async () => {
    const user = userEvent.setup();
    const refetch = mockProducts();
    productsApiMock.create.mockRejectedValue(new ApiRequestError("Nama produk duplikat", 409));
    render(<AdminProductsPage />);

    await user.click(screen.getByRole("button", { name: /Tambah produk/ }));
    await user.click(screen.getByRole("button", { name: "mock-save-product" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Nama produk duplikat");
    expect(refetch).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Tambah produk" })).toBeInTheDocument();
  });

  it("edits a product through its modal and handles update failure", async () => {
    const user = userEvent.setup();
    const refetch = mockProducts();
    productsApiMock.update.mockResolvedValue(published);
    render(<AdminProductsPage />);

    await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    const editDialog = screen.getByRole("dialog", { name: "Edit Produk: Paket Nasi Kotak" });
    expect(within(editDialog).getByText("edit-form")).toBeInTheDocument();
    await user.click(within(editDialog).getByRole("button", { name: "mock-save-product" }));

    await waitFor(() => expect(productsApiMock.update).toHaveBeenCalledWith("product-1", expect.any(Object)));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Produk diperbarui.");
    expect(screen.queryByRole("dialog")).toBeNull();

    productsApiMock.update.mockRejectedValue(new ApiRequestError("Data produk tidak valid", 400));
    await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    await user.click(screen.getByRole("button", { name: "mock-save-product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Data produk tidak valid");
    expect(screen.getByRole("dialog", { name: "Edit Produk: Paket Nasi Kotak" })).toBeInTheDocument();
  });

  it("confirms deletion, refetches, and shows success or failure", async () => {
    const user = userEvent.setup();
    const refetch = mockProducts();
    productsApiMock.remove.mockResolvedValueOnce(undefined);
    render(<AdminProductsPage />);

    await user.click(screen.getByRole("button", { name: "Hapus produk Paket Nasi Kotak" }));
    const dialog = screen.getByRole("dialog", { name: "Hapus produk?" });
    await user.click(within(dialog).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(productsApiMock.remove).toHaveBeenCalledWith("product-1"));
    expect(refetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Produk berhasil dihapus.");
    expect(screen.queryByRole("dialog")).toBeNull();

    productsApiMock.remove.mockRejectedValueOnce(new Error("DELETE gagal"));
    await user.click(screen.getByRole("button", { name: "Hapus produk Kue Nastar" }));
    await user.click(
      within(screen.getByRole("dialog", { name: "Hapus produk?" })).getByRole("button", {
        name: "Hapus",
      }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("DELETE gagal");
    expect(screen.getByRole("dialog", { name: "Hapus produk?" })).toBeInTheDocument();
  });
});
