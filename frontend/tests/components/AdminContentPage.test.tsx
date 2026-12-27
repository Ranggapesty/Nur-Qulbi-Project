import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/services/apiClient";
import { makeContent } from "../mocks/fixtures";

const contentApiMock = vi.hoisted(() => ({
  get: vi.fn(),
  update: vi.fn(),
  uploadOwnerPhoto: vi.fn(),
}));

vi.mock("@/features/content/services/contentApi", () => ({
  contentApi: contentApiMock,
}));

import DashboardContentPage from "@/app/(admin)/dashboard/content/page";

const baseContent = makeContent({
  businessName: "Nur'Qulbi Catering",
  tagline: "Serving delicious food since 1994",
  establishedYear: 1994,
  ownerPhotoUrl: "/uploads/owner-lama.webp",
});

describe("DashboardContentPage", () => {
  beforeEach(() => {
    contentApiMock.get.mockReset();
    contentApiMock.update.mockReset();
    contentApiMock.uploadOwnerPhoto.mockReset();
  });

  it("shows a loading state, hydrates fields, and saves normalized content", async () => {
    const user = userEvent.setup();
    contentApiMock.get.mockResolvedValue(baseContent);
    contentApiMock.update.mockResolvedValue(baseContent);
    render(<DashboardContentPage />);

    expect(screen.getByRole("status", { name: "Memuat profil usaha" })).toBeInTheDocument();

    const businessName = await screen.findByDisplayValue("Nur'Qulbi Catering");
    expect(screen.getByDisplayValue("1994")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Serving delicious food since 1994")).toBeInTheDocument();

    await user.clear(businessName);
    await user.type(businessName, "  Nur'Qulbi Baru  ");
    await user.clear(screen.getByDisplayValue("Serving delicious food since 1994"));
    await user.clear(screen.getByDisplayValue("1994"));
    await user.click(screen.getByRole("button", { name: /Simpan perubahan/ }));

    await waitFor(() =>
      expect(contentApiMock.update).toHaveBeenCalledWith(
        expect.objectContaining({
          businessName: "Nur'Qulbi Baru",
          tagline: null,
          establishedYear: null,
          address: baseContent.address,
        }),
      ),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Profil usaha berhasil disimpan.",
    );
  });

  it("shows a load error and keeps the form usable", async () => {
    contentApiMock.get.mockRejectedValue(new ApiRequestError("Konten gagal dimuat", 500));
    render(<DashboardContentPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Konten gagal dimuat");
    expect(screen.getByRole("button", { name: /Simpan perubahan/ })).toBeInTheDocument();
  });

  it("shows API and unexpected save errors", async () => {
    const user = userEvent.setup();
    contentApiMock.get.mockResolvedValue(baseContent);
    contentApiMock.update.mockRejectedValueOnce(new ApiRequestError("Nama usaha wajib diisi", 400));
    render(<DashboardContentPage />);

    await screen.findByDisplayValue("Nur'Qulbi Catering");
    await user.click(screen.getByRole("button", { name: /Simpan perubahan/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nama usaha wajib diisi");

    contentApiMock.update.mockRejectedValueOnce(new Error("boom"));
    await user.click(screen.getByRole("button", { name: /Simpan perubahan/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Gagal menyimpan profil usaha.",
    );
  });

  it("uploads an owner photo, updates the preview, and reports failures", async () => {
    const user = userEvent.setup();
    contentApiMock.get.mockResolvedValue(baseContent);
    contentApiMock.uploadOwnerPhoto.mockResolvedValueOnce({
      ...baseContent,
      ownerPhotoUrl: "/uploads/owner-baru.webp",
    });
    render(<DashboardContentPage />);

    await screen.findByDisplayValue("Nur'Qulbi Catering");
    const input = screen.getByLabelText(/Pilih gambar/);
    const file = new File(["x"], "owner.png", { type: "image/png" });
    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: "Unggah gambar" }));

    await waitFor(() => expect(contentApiMock.uploadOwnerPhoto).toHaveBeenCalledWith(file));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Foto pemilik berhasil diperbarui.",
    );
    expect(screen.getByAltText("Preview")).toHaveAttribute(
      "src",
      expect.stringContaining("/uploads/owner-baru.webp"),
    );

    contentApiMock.uploadOwnerPhoto.mockRejectedValueOnce(new ApiRequestError("Terlalu besar", 400));
    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: "Unggah gambar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Terlalu besar");

    contentApiMock.uploadOwnerPhoto.mockRejectedValueOnce(new Error("boom"));
    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: "Unggah gambar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal mengunggah foto.");
  });
});
