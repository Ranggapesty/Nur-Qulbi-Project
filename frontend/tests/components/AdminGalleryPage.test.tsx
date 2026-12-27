import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";
import type { GalleryItem } from "@/types/database";

const galleryApiMock = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/features/content/services/contentApi", () => ({
  galleryApi: galleryApiMock,
}));

import AdminGalleryPage from "@/app/(admin)/dashboard/gallery/page";

const item: GalleryItem = {
  id: "gallery-1",
  imageUrl: "/uploads/galeri.webp",
  caption: "Dokumentasi acara keluarga",
  sortOrder: 1,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function imageFile(type = "image/png", name = "galeri.png") {
  return new File(["x"], name, { type });
}

describe("AdminGalleryPage", () => {
  beforeEach(() => {
    galleryApiMock.list.mockReset();
    galleryApiMock.create.mockReset();
    galleryApiMock.update.mockReset();
    galleryApiMock.remove.mockReset();
  });

  it("shows loading, load errors, and the empty state", async () => {
    galleryApiMock.list.mockResolvedValueOnce([]);
    const { unmount } = render(<AdminGalleryPage />);
    expect(screen.getByRole("status", { name: "Memuat galeri" })).toBeInTheDocument();
    expect(await screen.findByText("Belum ada foto galeri")).toBeInTheDocument();
    unmount();

    galleryApiMock.list.mockRejectedValueOnce(new ApiRequestError("Galeri gagal dimuat", 500));
    const apiError = render(<AdminGalleryPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Galeri gagal dimuat");
    apiError.unmount();

    galleryApiMock.list.mockRejectedValueOnce(new Error("boom"));
    render(<AdminGalleryPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal memuat galeri");
  });

  it("keeps input focus while typing in the create modal", async () => {
    const user = userEvent.setup();
    galleryApiMock.list.mockResolvedValue([]);
    render(<AdminGalleryPage />);
    await screen.findByText("Belum ada foto galeri");

    await user.click(screen.getByRole("button", { name: /Tambah foto galeri/ }));
    const input = screen.getByLabelText("Keterangan foto");
    await user.click(input);
    await user.type(input, "Dokumentasi acara keluarga");

    expect(input).toHaveFocus();
    expect(input).toHaveValue("Dokumentasi acara keluarga");
  });

  it("validates the image, creates a gallery item, reloads, and shows a notice", async () => {
    const user = userEvent.setup();
    galleryApiMock.list.mockResolvedValueOnce([]).mockResolvedValueOnce([item]);
    galleryApiMock.create.mockResolvedValue(item);
    render(<AdminGalleryPage />);
    await screen.findByText("Belum ada foto galeri");

    await user.click(screen.getByRole("button", { name: /Tambah foto galeri/ }));
    const dialog = screen.getByRole("dialog", { name: "Tambah foto galeri" });
    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Foto galeri wajib diunggah.",
    );
    expect(galleryApiMock.create).not.toHaveBeenCalled();

    const imageInput = document.getElementById("gallery-image") as HTMLInputElement;
    fireEvent.change(imageInput, { target: { files: [imageFile("image/gif", "anim.gif")] } });
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Format gambar harus JPG, PNG, atau WebP.",
    );

    fireEvent.change(imageInput, { target: { files: [] } });
    await user.type(within(dialog).getByLabelText("Keterangan foto"), "Dokumentasi acara keluarga");
    await user.upload(imageInput, imageFile());
    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(galleryApiMock.create).toHaveBeenCalledWith({
        caption: "Dokumentasi acara keluarga",
        image: expect.any(File),
      }),
    );
    expect(await screen.findByText("Dokumentasi acara keluarga")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Foto galeri ditambahkan.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(galleryApiMock.list).toHaveBeenCalledTimes(2);
  });

  it("maps create API errors and fallback errors while keeping the modal open", async () => {
    const user = userEvent.setup();
    galleryApiMock.list.mockResolvedValue([]);
    galleryApiMock.create.mockRejectedValueOnce(new ApiRequestError("Gambar ditolak server", 400));
    render(<AdminGalleryPage />);
    await screen.findByText("Belum ada foto galeri");

    await user.click(screen.getByRole("button", { name: /Tambah foto galeri/ }));
    const dialog = screen.getByRole("dialog", { name: "Tambah foto galeri" });
    const imageInput = document.getElementById("gallery-image") as HTMLInputElement;
    await user.upload(imageInput, imageFile());
    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Gambar ditolak server");

    galleryApiMock.create.mockRejectedValueOnce(new Error("boom"));
    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Gagal menyimpan foto galeri",
    );
    expect(screen.getByRole("dialog", { name: "Tambah foto galeri" })).toBeInTheDocument();
  });

  it("edits and deletes gallery items with reload, notices, and error handling", async () => {
    const user = userEvent.setup();
    galleryApiMock.list
      .mockResolvedValueOnce([item])
      .mockResolvedValueOnce([{ ...item, caption: "Keterangan baru" }])
      .mockResolvedValueOnce([item]);
    galleryApiMock.update.mockResolvedValueOnce({ ...item, caption: "Keterangan baru" });
    galleryApiMock.remove.mockResolvedValueOnce(undefined);
    galleryApiMock.remove.mockRejectedValueOnce(new ApiRequestError("Tidak boleh dihapus", 403));
    render(<AdminGalleryPage />);
    expect(await screen.findByText(item.caption!)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const editDialog = screen.getByRole("dialog", { name: "Edit foto galeri" });
    const captionInput = within(editDialog).getByLabelText("Keterangan foto");
    await user.clear(captionInput);
    await user.type(captionInput, "Keterangan baru");
    await user.click(within(editDialog).getByRole("button", { name: "Simpan perubahan" }));

    await waitFor(() =>
      expect(galleryApiMock.update).toHaveBeenCalledWith("gallery-1", {
        caption: "Keterangan baru",
      }),
    );
    expect(await screen.findByText("Keterangan baru")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Foto galeri diperbarui.");

    await user.click(screen.getByRole("button", { name: "Hapus foto Keterangan baru" }));
    let dialog = screen.getByRole("dialog", { name: "Hapus foto galeri?" });
    await user.click(within(dialog).getByRole("button", { name: "Hapus" }));
    await waitFor(() => expect(galleryApiMock.remove).toHaveBeenCalledWith("gallery-1"));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Foto galeri berhasil dihapus.",
    );

    await user.click(screen.getByRole("button", { name: `Hapus foto ${item.caption}` }));
    dialog = screen.getByRole("dialog", { name: "Hapus foto galeri?" });
    await user.click(within(dialog).getByRole("button", { name: "Hapus" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Tidak boleh dihapus");
  });

  it("maps edit and delete fallback errors", async () => {
    const user = userEvent.setup();
    galleryApiMock.list.mockResolvedValue([item]);
    galleryApiMock.update.mockRejectedValueOnce(new Error("boom"));
    galleryApiMock.remove.mockRejectedValueOnce(new Error("boom"));
    render(<AdminGalleryPage />);
    await screen.findByText(item.caption!);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const editDialog = screen.getByRole("dialog", { name: "Edit foto galeri" });
    await user.click(within(editDialog).getByRole("button", { name: "Simpan perubahan" }));
    expect(await within(editDialog).findByRole("alert")).toHaveTextContent(
      "Gagal menyimpan foto galeri",
    );
    await user.click(within(editDialog).getByRole("button", { name: "Tutup" }));

    await user.click(screen.getByRole("button", { name: `Hapus foto ${item.caption}` }));
    const deleteDialog = screen.getByRole("dialog", { name: "Hapus foto galeri?" });
    await user.click(within(deleteDialog).getByRole("button", { name: "Hapus" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal menghapus foto galeri");
  });
});
