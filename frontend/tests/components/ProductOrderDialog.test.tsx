import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeContent, makeProduct } from "../mocks/fixtures";
import type { Content } from "@/types/database";

const contentMock = vi.hoisted(() => vi.fn());

vi.mock("@/features/content/hooks/useContent", () => ({
  useContent: contentMock,
}));

import { ProductOrderDialog } from "@/components/organisms/ProductOrderDialog";

function mockContentResult(overrides: {
  content?: Content | null;
  loading?: boolean;
  error?: string | null;
} = {}) {
  contentMock.mockReturnValue({
    content: makeContent({ businessName: "NurQulbi", whatsappNumber: "08123456789" }),
    loading: false,
    error: null,
    ...overrides,
  });
}

function whatsAppMessage(link: HTMLElement): string {
  const href = link.getAttribute("href");
  if (!href) throw new Error("Missing WhatsApp link href");
  return new URL(href).searchParams.get("text") ?? "";
}

beforeEach(() => {
  contentMock.mockReset();
  mockContentResult();
});

describe("ProductOrderDialog", () => {
  it("renders product details, minimum order, quick quantities, and a WhatsApp link without price", () => {
    const product = makeProduct({
      name: "Paket Nasi Kotak",
      category: "catering",
      price: 25000,
      minOrder: 20,
    });
    const onClose = vi.fn();
    render(<ProductOrderDialog product={product} onClose={onClose} />);

    const dialog = screen.getByRole("dialog", { name: "Paket Nasi Kotak" });
    expect(dialog).toBeInTheDocument();
    expect(screen.queryByText(/25\.000/)).toBeNull();
    expect(screen.queryByText("Harga")).toBeNull();
    expect(screen.getAllByText("20 porsi").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Jumlah (porsi)")).toHaveValue(20);

    for (const quantity of [20, 40, 100, 200]) {
      expect(screen.getByRole("button", { name: `${quantity} porsi` })).toBeInTheDocument();
    }

    const link = screen.getByRole("link", { name: /Lanjutkan ke WhatsApp/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/628123456789\?text=/);

    const message = whatsAppMessage(link);
    expect(message).toContain("Halo NurQulbi");
    expect(message).toContain("Produk: Paket Nasi Kotak");
    expect(message).toContain("Jumlah: 20 porsi");
    expect(message).toContain("detail pesanan");
    expect(message).not.toContain("total harga");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("updates the quantity, validates below-minimum input, and recovers", async () => {
    const user = userEvent.setup();
    const product = makeProduct({ name: "Paket Nasi Kotak", minOrder: 20, category: "catering" });
    render(<ProductOrderDialog product={product} onClose={vi.fn()} />);

    const input = screen.getByLabelText("Jumlah (porsi)");
    await user.click(screen.getByRole("button", { name: "Tambah jumlah porsi" }));
    expect(input).toHaveValue(21);

    await user.click(screen.getByRole("button", { name: "40 porsi" }));
    expect(input).toHaveValue(40);
    expect(whatsAppMessage(screen.getByRole("link", { name: /Lanjutkan ke WhatsApp/ }))).toContain(
      "Jumlah: 40 porsi",
    );

    fireEvent.change(input, { target: { value: "5" } });
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Masukkan jumlah minimal 20 porsi.",
      ),
    );
    expect(screen.queryByRole("link", { name: /Lanjutkan ke WhatsApp/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Kurangi jumlah porsi" }));
    expect(input).toHaveValue(20);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lanjutkan ke WhatsApp/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Kurangi jumlah porsi" }));
    expect(input).toHaveValue(20);
  });

  it("falls back to box units and one minimum when values are missing without showing price", () => {
    const product = makeProduct({
      name: "Kue Nastar",
      category: "snack",
      price: 65000,
      minOrder: null,
    });
    render(<ProductOrderDialog product={product} onClose={vi.fn()} />);

    expect(screen.queryByText(/65\.000/)).toBeNull();
    expect(screen.queryByText("Hubungi kami")).toBeNull();
    expect(screen.getAllByText("1 box").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Jumlah (box)")).toHaveValue(1);
    expect(screen.getByRole("button", { name: "1 box" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10 box" })).toBeInTheDocument();
    expect(whatsAppMessage(screen.getByRole("link", { name: /Lanjutkan ke WhatsApp/ }))).toContain(
      "Jumlah: 1 box",
    );
  });

  it("shows loading, error, and missing-number states instead of a link", () => {
    const product = makeProduct();
    mockContentResult({ content: null, loading: true });
    const loadingRender = render(<ProductOrderDialog product={product} onClose={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Memuat informasi kontak...");
    expect(screen.queryByRole("link", { name: /Lanjutkan ke WhatsApp/ })).toBeNull();
    loadingRender.unmount();

    mockContentResult({ content: null, loading: false, error: "Gagal" });
    const errorRender = render(<ProductOrderDialog product={product} onClose={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Informasi WhatsApp tidak dapat dimuat. Coba lagi nanti.",
    );
    expect(screen.queryByRole("link", { name: /Lanjutkan ke WhatsApp/ })).toBeNull();
    errorRender.unmount();

    mockContentResult({
      content: makeContent({ whatsappNumber: null }),
      loading: false,
      error: null,
    });
    render(<ProductOrderDialog product={product} onClose={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nomor WhatsApp belum tersedia. Silakan hubungi admin.",
    );
    expect(screen.queryByRole("link", { name: /Lanjutkan ke WhatsApp/ })).toBeNull();
  });

  it("locks body scroll, focuses close, closes via button, backdrop, and Escape, and restores scroll", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const view = render(<ProductOrderDialog product={makeProduct()} onClose={onClose} />);

    const dialog = screen.getByRole("dialog");
    const close = screen.getByRole("button", { name: "Tutup form pemesanan" });
    expect(close).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(close);
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(dialog.parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(3);

    fireEvent.keyDown(window, { key: "Enter" });
    expect(onClose).toHaveBeenCalledTimes(3);

    view.unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
