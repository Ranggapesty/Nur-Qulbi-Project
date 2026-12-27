import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeProduct } from "../mocks/fixtures";

const compressMock = vi.hoisted(() => vi.fn());
const applyMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/imageUpload", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/imageUpload")>();
  return { ...actual, compressImageFile: compressMock };
});

vi.mock("@/lib/imageFilters", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/imageFilters")>();
  return { ...actual, applyPhotoAdjustments: applyMock };
});

import { ProductForm } from "@/components/organisms/ProductForm";

beforeEach(() => {
  compressMock.mockReset();
  applyMock.mockReset();
  applyMock.mockImplementation(async (file: File) => file);
});

function getForm(): HTMLFormElement {
  const form = document.querySelector("form");
  if (!form) throw new Error("Product form not found");
  return form;
}

async function uploadCompressedImage(original: File, compressed: File) {
  compressMock.mockResolvedValue({ file: compressed, compressed: true });
  const imageInput = screen.getByLabelText("Foto Produk");
  fireEvent.change(imageInput, { target: { files: [original] } });
  await waitFor(() => expect(compressMock).toHaveBeenCalledWith(original));
  await waitFor(
    () => expect(screen.getByAltText("Pratinjau foto produk")).toBeInTheDocument(),
    { timeout: 1500 },
  );
}

describe("ProductForm", () => {
  it("validates the name and submits normalized values", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ProductForm onSubmit={onSubmit} />);

    fireEvent.submit(getForm());
    expect(screen.getByText("Nama produk wajib diisi")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^Nama produk/), {
      target: { value: "  Paket Nasi  " },
    });
    fireEvent.change(screen.getByLabelText("Kategori"), { target: { value: "snack" } });
    expect(screen.queryByLabelText("Harga (Rp)")).toBeNull();
    fireEvent.change(screen.getByLabelText("Deskripsi"), {
      target: { value: "  Deskripsi singkat  " },
    });
    fireEvent.change(screen.getByLabelText(/^Minimal Pesanan/), { target: { value: "20" } });
    await user.click(screen.getByRole("checkbox", { name: /Tampilkan di website/ }));
    fireEvent.submit(getForm());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Paket Nasi",
      category: "snack",
      description: "Deskripsi singkat",
      minOrder: "20",
      isPublished: false,
      image: undefined,
    });
  });

  it("hydrates initial product values and delegates cancel", async () => {
    const user = userEvent.setup();
    const initial = makeProduct({
      name: "Paket Lama",
      category: "snack",
      price: 45000,
      description: "Deskripsi lama",
      minOrder: 20,
      isPublished: false,
      imageUrl: "/uploads/lama.webp",
    });
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(<ProductForm initial={initial} onSubmit={onSubmit} onCancel={onCancel} />);

    expect(screen.getByLabelText(/^Nama produk/)).toHaveValue("Paket Lama");
    expect(screen.getByLabelText("Kategori")).toHaveValue("snack");
    expect(screen.queryByLabelText("Harga (Rp)")).toBeNull();
    expect(screen.getByLabelText("Deskripsi")).toHaveValue("Deskripsi lama");
    expect(screen.getByLabelText(/^Minimal Pesanan/)).toHaveValue(20);
    expect(screen.queryByLabelText(/^Kalori/)).toBeNull();
    expect(screen.queryByLabelText(/^Urutan/)).toBeNull();
    expect(screen.getByRole("checkbox", { name: /Tampilkan di website/ })).not.toBeChecked();
    expect(
      screen.getByText("Foto saat ini tetap dipakai jika Anda tidak mengunggah foto baru."),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Paket Lama").getAttribute("src")).toContain("/uploads/lama.webp");
    expect(screen.getByRole("button", { name: "Simpan perubahan" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Batal" }));
    expect(onCancel).toHaveBeenCalledOnce();

    fireEvent.submit(getForm());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Paket Lama",
      category: "snack",
      description: "Deskripsi lama",
      minOrder: "20",
      isPublished: false,
      image: undefined,
    });
  });

  it("uses photo filter presets directly without manual adjustment inputs", async () => {
    const user = userEvent.setup();
    render(<ProductForm onSubmit={vi.fn()} />);

    const preset = screen.getByLabelText("Preset");
    expect(preset).toHaveValue("professional");
    expect(screen.getByText("Hangat seimbang, warna makanan lebih menggugah.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Warmth")).toBeNull();
    expect(screen.queryByLabelText("Tint")).toBeNull();
    expect(screen.queryByLabelText("Saturation")).toBeNull();
    expect(screen.queryByLabelText("Brilliance")).toBeNull();
    expect(screen.queryByLabelText("Contrast")).toBeNull();
    expect(screen.queryByText(/Rekomendasi: Warmth/)).toBeNull();
    expect(screen.queryByRole("option", { name: "Kustom" })).toBeNull();

    await user.selectOptions(preset, "warm-golden");
    expect(preset).toHaveValue("warm-golden");
    expect(screen.getByText("Nuansa emas hangat untuk makanan rumahan.")).toBeInTheDocument();

    await user.selectOptions(preset, "none");
    expect(preset).toHaveValue("none");
    expect(screen.getByText("Gunakan foto asli tanpa penyesuaian.")).toBeInTheDocument();
  });

  it("rejects unsupported image types before compression", async () => {
    render(<ProductForm onSubmit={vi.fn()} />);
    const gif = new File(["x"], "foto.gif", { type: "image/gif" });

    fireEvent.change(screen.getByLabelText("Foto Produk"), { target: { files: [gif] } });

    expect(await screen.findByText("Format gambar harus JPG, PNG, atau WebP.")).toBeInTheDocument();
    expect(compressMock).not.toHaveBeenCalled();
    expect(applyMock).not.toHaveBeenCalled();
  });

  it("compresses an upload, shows a preview, and submits the filtered image", async () => {
    const onSubmit = vi.fn();
    const original = new File(["x"], "foto.png", { type: "image/png" });
    const compressed = new File(["x"], "foto.jpg", { type: "image/jpeg" });
    const filtered = new File(["y"], "foto-filtered.jpg", { type: "image/jpeg" });
    render(<ProductForm onSubmit={onSubmit} />);

    await uploadCompressedImage(original, compressed);

    expect(screen.getByText(/Gambar dikompres otomatis/)).toBeInTheDocument();
    expect(screen.getByText("Pratinjau hasil filter")).toBeInTheDocument();
    expect(screen.getByText("Filter aktif")).toBeInTheDocument();

    applyMock.mockReset();
    applyMock.mockResolvedValueOnce(filtered);
    fireEvent.change(screen.getByLabelText(/^Nama produk/), { target: { value: "Paket Baru" } });
    fireEvent.submit(getForm());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      name: "Paket Baru",
      image: filtered,
    });
  });

  it("falls back to the uploaded image when filter processing fails on submit", async () => {
    const onSubmit = vi.fn();
    const original = new File(["x"], "foto.png", { type: "image/png" });
    const compressed = new File(["x"], "foto.jpg", { type: "image/jpeg" });
    render(<ProductForm onSubmit={onSubmit} />);

    await uploadCompressedImage(original, compressed);

    applyMock.mockReset();
    applyMock.mockRejectedValueOnce(new Error("filter gagal"));
    fireEvent.change(screen.getByLabelText(/^Nama produk/), { target: { value: "Paket Baru" } });
    fireEvent.submit(getForm());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].image).toBe(compressed);
  });

  it("falls back to the original compressed image when preview adjustment fails", async () => {
    const original = new File(["x"], "foto.png", { type: "image/png" });
    const compressed = new File(["x"], "foto.jpg", { type: "image/jpeg" });
    compressMock.mockResolvedValue({ file: compressed, compressed: true });
    applyMock.mockRejectedValueOnce(new Error("filter gagal"));
    render(<ProductForm onSubmit={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Foto Produk"), {
      target: { files: [original] },
    });

    await waitFor(() => expect(applyMock).toHaveBeenCalled());
    await waitFor(
      () => expect(screen.getByAltText("Pratinjau foto produk")).toBeInTheDocument(),
      { timeout: 1500 },
    );
    expect(URL.createObjectURL).toHaveBeenCalledWith(compressed);
  });

  it("shows a compression error and does not attach an image", async () => {
    const onSubmit = vi.fn();
    compressMock.mockRejectedValue(new Error("Gagal mengompres gambar."));
    render(<ProductForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Foto Produk"), {
      target: { files: [new File(["x"], "foto.jpg", { type: "image/jpeg" })] },
    });

    expect(await screen.findByText("Gagal mengompres gambar.")).toBeInTheDocument();
    expect(screen.queryByText("Filter aktif")).toBeNull();

    fireEvent.change(screen.getByLabelText(/^Nama produk/), { target: { value: "Paket" } });
    fireEvent.submit(getForm());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].image).toBeUndefined();
  });

  it("omits the compression notice when no processing was needed and handles clearing a file selection", async () => {
    const compressed = new File(["x"], "foto.jpg", { type: "image/jpeg" });
    compressMock.mockResolvedValue({ file: compressed, compressed: false });
    render(<ProductForm onSubmit={vi.fn()} />);
    const imageInput = screen.getByLabelText("Foto Produk");

    fireEvent.change(imageInput, {
      target: { files: [new File(["x"], "foto.jpg", { type: "image/jpeg" })] },
    });
    await waitFor(() => expect(compressMock).toHaveBeenCalledOnce());
    expect(screen.queryByText(/Gambar dikompres otomatis/)).toBeNull();

    fireEvent.change(imageInput, { target: { files: [] } });
    expect(screen.queryByAltText("Pratinjau foto produk")).toBeNull();
  });
});
