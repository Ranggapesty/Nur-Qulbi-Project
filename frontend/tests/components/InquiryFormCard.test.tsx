import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeContent, makeProduct } from "../mocks/fixtures";

const productsHookMock = vi.hoisted(() => vi.fn());

vi.mock("@/features/products/hooks/useProducts", () => ({
  useProducts: productsHookMock,
}));

vi.mock("@/components/organisms/ProductPickerDialog", () => ({
  ProductPickerDialog: (props: any) =>
    props.open ? (
      <div data-testid="picker-dialog">
        <button type="button" onClick={() => props.onAdd(props.products[0], 2)}>
          mock-add-first
        </button>
        <button type="button" onClick={() => props.onAdd(props.products[0], 5)}>
          mock-add-first-five
        </button>
        <button type="button" onClick={() => props.onAdd(props.products[1], 1)}>
          mock-add-second
        </button>
        <button type="button" onClick={() => props.onChangeQuantity(props.products[0].id, 7)}>
          mock-update-first
        </button>
        <button type="button" onClick={() => props.onChangeQuantity(props.products[0].id, 0)}>
          mock-remove-first
        </button>
        <button type="button" onClick={() => props.onRemove(props.products[1].id)}>
          mock-direct-remove-second
        </button>
        <button type="button" onClick={() => props.onDone()}>
          mock-done
        </button>
      </div>
    ) : null,
}));

import { InquiryFormCard } from "@/components/organisms/InquiryFormCard";

const catering = makeProduct({
  id: "product-1",
  name: "Paket Nasi Kotak",
  category: "catering",
  minOrder: 20,
});
const snack = makeProduct({
  id: "product-2",
  name: "Kue Nastar",
  category: "snack",
  minOrder: 5,
});
const content = makeContent({ businessName: "NurQulbi", whatsappNumber: "08123456789" });

beforeEach(() => {
  productsHookMock.mockReset();
  productsHookMock.mockReturnValue({
    products: [catering, snack],
    loading: false,
    error: null,
    refetch: vi.fn(),
  });
});

function getForm(container: HTMLElement): HTMLFormElement {
  const form = container.querySelector("form");
  if (!form) throw new Error("Inquiry form not found");
  return form;
}

describe("InquiryFormCard", () => {
  it("requires a name and phone number before opening WhatsApp", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(<InquiryFormCard content={content} />);

    expect(screen.getByText("Beri tahu kebutuhan Anda")).toBeInTheDocument();
    fireEvent.submit(getForm(container));

    expect(screen.getByRole("alert")).toHaveTextContent("Nama dan nomor telepon wajib diisi.");
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("shows an error when the destination WhatsApp number is unavailable", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(
      <InquiryFormCard content={makeContent({ whatsappNumber: null })} />,
    );

    fireEvent.change(screen.getByLabelText(/^Nama/), { target: { value: "Siti" } });
    fireEvent.change(screen.getByLabelText(/^Nomor WhatsApp/), { target: { value: "0812345" } });
    fireEvent.submit(getForm(container));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nomor WhatsApp tujuan belum tersedia. Silakan coba lagi nanti.",
    );
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("handles a null content object when submitting", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(<InquiryFormCard content={null} />);

    fireEvent.change(screen.getByLabelText(/^Nama/), { target: { value: "Siti" } });
    fireEvent.change(screen.getByLabelText(/^Nomor WhatsApp/), { target: { value: "0812345" } });
    fireEvent.submit(getForm(container));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Nomor WhatsApp tujuan belum tersedia. Silakan coba lagi nanti.",
    );
    expect(openSpy).not.toHaveBeenCalled();
  });

  it("opens the picker and manages adding, updating, and removing cart items", async () => {
    const user = userEvent.setup();
    render(<InquiryFormCard content={content} />);

    await user.click(screen.getByRole("button", { name: /Klik untuk memilih menu/ }));
    expect(screen.getByTestId("picker-dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "mock-add-first" }));
    expect(screen.getByRole("button", { name: /1 menu dipilih/ })).toHaveTextContent(
      "Paket Nasi Kotak (2 porsi)",
    );

    await user.click(screen.getByRole("button", { name: "mock-add-first-five" }));
    expect(screen.getByRole("button", { name: /1 menu dipilih/ })).toHaveTextContent(
      "Paket Nasi Kotak (5 porsi)",
    );

    await user.click(screen.getByRole("button", { name: "mock-add-second" }));
    expect(screen.getByRole("button", { name: /2 menu dipilih/ })).toHaveTextContent(
      "Kue Nastar (1 box)",
    );

    await user.click(screen.getByRole("button", { name: "mock-update-first" }));
    expect(screen.getByRole("button", { name: /2 menu dipilih/ })).toHaveTextContent(
      "Paket Nasi Kotak (7 porsi)",
    );

    await user.click(screen.getByRole("button", { name: "mock-remove-first" }));
    expect(screen.getByRole("button", { name: /1 menu dipilih/ })).toHaveTextContent(
      "Kue Nastar (1 box)",
    );
    expect(screen.getByRole("button", { name: /1 menu dipilih/ })).not.toHaveTextContent(
      "Paket Nasi Kotak",
    );

    await user.click(screen.getByRole("button", { name: "mock-direct-remove-second" }));
    expect(screen.getByRole("button", { name: /Klik untuk memilih menu/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "mock-done" }));
    expect(screen.queryByTestId("picker-dialog")).toBeNull();
  });

  it("opens the picker and closes it from the button again", async () => {
    const user = userEvent.setup();
    render(<InquiryFormCard content={content} />);

    const trigger = screen.getByRole("button", { name: /Klik untuk memilih menu/ });
    await user.click(trigger);
    expect(screen.getByTestId("picker-dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "mock-done" }));
    expect(screen.queryByTestId("picker-dialog")).toBeNull();
  });

  it("builds a WhatsApp message with the form values and selected products", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(<InquiryFormCard content={content} />);

    fireEvent.change(screen.getByLabelText(/^Nama/), { target: { value: "  Siti  " } });
    fireEvent.change(screen.getByLabelText(/^Nomor WhatsApp/), {
      target: { value: " 08123456789 " },
    });
    fireEvent.change(screen.getByLabelText("Tanggal acara"), {
      target: { value: "2026-02-10" },
    });
    fireEvent.change(screen.getByLabelText("Catatan tambahan"), {
      target: { value: "  Tanpa sambal  " },
    });

    await user.click(screen.getByRole("button", { name: /Klik untuk memilih menu/ }));
    await user.click(screen.getByRole("button", { name: "mock-add-first" }));
    await user.click(screen.getByRole("button", { name: "mock-add-second" }));
    await user.click(screen.getByRole("button", { name: "mock-done" }));

    fireEvent.submit(getForm(container));
    await waitFor(() => expect(openSpy).toHaveBeenCalledOnce());

    const [url, target, features] = openSpy.mock.calls[0];
    expect(url).toMatch(/^https:\/\/wa\.me\/628123456789\?text=/);
    expect(target).toBe("_blank");
    expect(features).toBe("noopener,noreferrer");

    const message = new URL(String(url)).searchParams.get("text") ?? "";
    expect(message).toContain("Halo NurQulbi, saya ingin mengirim permintaan.");
    expect(message).toContain("*Nama:* Siti");
    expect(message).toContain("*Nomor WhatsApp:* 08123456789");
    expect(message).toContain("Paket Nasi Kotak: 2 porsi");
    expect(message).toContain("Kue Nastar: 1 box");
    expect(message).toContain("*Tanggal acara:* 2026-02-10");
    expect(message).toContain("*Catatan tambahan:* Tanpa sambal");
  });

  it("omits optional fields and menu lines when they are empty", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container } = render(<InquiryFormCard content={content} />);

    fireEvent.change(screen.getByLabelText(/^Nama/), { target: { value: "Budi" } });
    fireEvent.change(screen.getByLabelText(/^Nomor WhatsApp/), { target: { value: "0812345678" } });
    await user.click(screen.getByRole("button", { name: /Klik untuk memilih menu/ }));
    await user.click(screen.getByRole("button", { name: "mock-done" }));
    fireEvent.submit(getForm(container));

    await waitFor(() => expect(openSpy).toHaveBeenCalledOnce());
    const message = new URL(String(openSpy.mock.calls[0][0])).searchParams.get("text") ?? "";
    expect(message).toContain("*Nama:* Budi");
    expect(message).not.toContain("*Menu yang diminati:*");
    expect(message).not.toContain("*Tanggal acara:*");
    expect(message).not.toContain("*Catatan tambahan:*");
  });
});
