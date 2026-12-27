import type { ComponentProps } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeProduct } from "../mocks/fixtures";

import { ProductPickerDialog } from "@/components/organisms/ProductPickerDialog";

type PickerProps = ComponentProps<typeof ProductPickerDialog>;

const catering = makeProduct({
  id: "product-1",
  name: "Paket Nasi Kotak",
  category: "catering",
  price: 25000,
});
const snack = makeProduct({
  id: "product-2",
  name: "Kue Nastar",
  category: "snack",
  price: 65000,
  minOrder: 5,
  imageUrl: "/uploads/nastar.webp",
});
const hidden = makeProduct({
  id: "product-3",
  name: "Produk Lama",
  category: "unknown",
});

function renderPicker(overrides: Partial<PickerProps> = {}) {
  const props: PickerProps = {
    open: true,
    products: [catering, snack, hidden],
    loading: false,
    error: null,
    cart: [],
    onClose: vi.fn(),
    onAdd: vi.fn(),
    onChangeQuantity: vi.fn(),
    onRemove: vi.fn(),
    onDone: vi.fn(),
    ...overrides,
  };
  const view = render(<ProductPickerDialog {...props} />);
  return { ...view, props };
}

describe("ProductPickerDialog", () => {
  it("shows only public categories, groups products, and filters by search and category", async () => {
    const user = userEvent.setup();
    renderPicker();

    expect(screen.getByRole("dialog", { name: "Pilih menu yang diminati" })).toBeInTheDocument();
    expect(screen.getByText("Paket Nasi Kotak")).toBeInTheDocument();
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
    expect(screen.queryByText("Produk Lama")).toBeNull();
    expect(screen.queryByText(/25\.000/)).toBeNull();
    expect(screen.queryByText(/65\.000/)).toBeNull();
    expect(screen.getByText("Min. 20 porsi")).toBeInTheDocument();
    expect(screen.getByText("Min. 5 box")).toBeInTheDocument();

    const all = screen.getByRole("button", { name: /^Semua/ });
    const cateringButton = screen.getByRole("button", { name: /^Catering/ });
    const snackButton = screen.getByRole("button", { name: /^Snack/ });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(cateringButton).toHaveTextContent("1");
    expect(snackButton).toHaveTextContent("1");
    expect(screen.getByRole("region", { name: "Kategori Catering" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Kategori Snack" })).toBeInTheDocument();

    const search = screen.getByPlaceholderText("Cari menu...");
    await user.type(search, "nastar");
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
    expect(screen.queryByText("Paket Nasi Kotak")).toBeNull();

    await user.type(search, "zzz");
    expect(screen.getByText("Menu tidak ditemukan.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filter" }));
    expect(search).toHaveValue("");
    expect(screen.getByText("Paket Nasi Kotak")).toBeInTheDocument();
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();

    await user.click(snackButton);
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
    expect(screen.queryByText("Paket Nasi Kotak")).toBeNull();
    expect(screen.getByRole("button", { name: /^Snack/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(all);
    expect(screen.getByText("Paket Nasi Kotak")).toBeInTheDocument();
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
  });

  it("resets search and category filters when reopened", async () => {
    const user = userEvent.setup();
    const { props, rerender } = renderPicker();

    await user.type(screen.getByPlaceholderText("Cari menu..."), "nastar");
    await user.click(screen.getByRole("button", { name: /^Snack/ }));

    rerender(<ProductPickerDialog {...props} open={false} />);
    expect(screen.queryByRole("dialog")).toBeNull();

    rerender(<ProductPickerDialog {...props} open />);
    expect(screen.getByPlaceholderText("Cari menu...")).toHaveValue("");
    expect(screen.getByRole("button", { name: /^Semua/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Paket Nasi Kotak")).toBeInTheDocument();
    expect(screen.getByText("Kue Nastar")).toBeInTheDocument();
  });

  it("shows loading and error states", () => {
    const loadingView = renderPicker({ loading: true, products: [] });
    expect(screen.getByText("Memuat daftar menu...")).toBeInTheDocument();
    expect(screen.queryByText("Menu tidak ditemukan.")).toBeNull();
    loadingView.unmount();

    renderPicker({ error: "Gagal memuat menu", products: [] });
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal memuat menu");
    expect(screen.queryByText("Menu tidak ditemukan.")).toBeNull();
  });

  it("steps and normalizes per-product quantities before adding", async () => {
    const user = userEvent.setup();
    const { props } = renderPicker();

    const productItem = screen.getByText("Kue Nastar", { selector: "p" }).closest("li");
    if (!productItem) throw new Error("Product item not found");
    const quantity = within(productItem).getByLabelText("Jumlah Kue Nastar");
    expect(quantity).toHaveValue(1);

    await user.click(
      within(productItem).getByRole("button", { name: "Tambah jumlah Kue Nastar" }),
    );
    expect(quantity).toHaveValue(2);

    await user.click(
      within(productItem).getByRole("button", { name: "Kurangi jumlah Kue Nastar" }),
    );
    expect(quantity).toHaveValue(1);

    fireEvent.change(quantity, { target: { value: "0" } });
    await user.click(
      within(productItem).getByRole("button", { name: "Tambah jumlah Kue Nastar" }),
    );
    expect(quantity).toHaveValue(2);

    const pickButton = within(productItem).getByText("Pilih").closest("button");
    if (!pickButton) throw new Error("Pick button not found");
    await user.click(pickButton);
    expect(props.onAdd).toHaveBeenCalledWith(snack, 2);
    expect(quantity).toHaveValue(1);
  });

  it("shows selected cart items and delegates quantity, remove, and done actions", async () => {
    const user = userEvent.setup();
    const cart = [
      { productId: "product-2", name: "Kue Nastar", category: "snack", unit: "box", quantity: 2 },
    ];
    const { props } = renderPicker({ cart });

    const productItem = screen.getByText("Kue Nastar", { selector: "p" }).closest("li");
    if (!productItem) throw new Error("Product item not found");
    expect(within(productItem).getByText("2 box")).toBeInTheDocument();
    const addMoreButton = within(productItem).getByText("Tambah").closest("button");
    if (!addMoreButton) throw new Error("Add more button not found");
    await user.click(addMoreButton);
    expect(props.onAdd).toHaveBeenCalledWith(snack, 3);

    const heading = screen.getByRole("heading", { name: "Menu dipilih" });
    const cartPanel = heading.parentElement?.parentElement;
    if (!cartPanel) throw new Error("Cart panel not found");
    expect(within(cartPanel).getByText("Kue Nastar")).toBeInTheDocument();
    expect(within(cartPanel).getByText("2 box")).toBeInTheDocument();

    await user.click(
      within(cartPanel).getByRole("button", { name: "Kurangi jumlah Kue Nastar" }),
    );
    expect(props.onChangeQuantity).toHaveBeenCalledWith("product-2", 1);

    await user.click(
      within(cartPanel).getByRole("button", { name: "Tambah jumlah Kue Nastar" }),
    );
    expect(props.onChangeQuantity).toHaveBeenCalledWith("product-2", 3);

    await user.click(within(cartPanel).getByRole("button", { name: "Hapus Kue Nastar" }));
    expect(props.onRemove).toHaveBeenCalledWith("product-2");

    const doneButton = screen.getByRole("button", { name: /Simpan menu \(1\)/ });
    expect(doneButton).not.toBeDisabled();
    await user.click(doneButton);
    expect(props.onDone).toHaveBeenCalledOnce();
  });

  it("disables saving with an empty cart and closes via the close controls", async () => {
    const user = userEvent.setup();
    const { props } = renderPicker();

    const doneButton = screen.getByRole("button", { name: /Simpan menu \(0\)/ });
    expect(doneButton).toBeDisabled();
    await user.click(doneButton);
    expect(props.onDone).not.toHaveBeenCalled();

    const closeButtons = screen.getAllByRole("button", { name: "Tutup" });
    await user.click(closeButtons[closeButtons.length - 1]);
    expect(props.onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(props.onClose).toHaveBeenCalledTimes(2);
  });
});
