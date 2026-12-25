import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProductInput } from "../../src/modules/products/products.validation";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  deleteUploadByUrl: vi.fn(),
}));

vi.mock("../../src/config/database", () => ({
  prisma: {
    product: {
      findUnique: mocks.findUnique,
      findMany: mocks.findMany,
      create: mocks.create,
      update: mocks.update,
      delete: mocks.delete,
    },
  },
}));

vi.mock("../../src/lib/imageStorage", () => ({
  deleteUploadByUrl: mocks.deleteUploadByUrl,
}));

import { create, getBySlug, listAll, listPublished, remove, update } from "../../src/modules/products/products.service";

const baseProduct = {
  id: "p1",
  name: "Paket Nasi",
  slug: "paket-nasi",
  category: "catering",
  price: "45000",
  description: "Enak",
  minOrder: "20",
  calories: "650",
  imageUrl: "/uploads/paket.webp",
  sortOrder: 1,
  isPublished: true,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("products service", () => {
  beforeEach(() => {
    for (const mock of Object.values(mocks)) mock.mockReset();
    mocks.findMany.mockResolvedValue([]);
    mocks.deleteUploadByUrl.mockResolvedValue(undefined);
  });

  it("lists published products with filters and serializes prices", async () => {
    mocks.findMany.mockResolvedValue([
      baseProduct,
      { ...baseProduct, id: "p2", price: null },
    ]);

    const result = await listPublished({ category: "catering", search: "nasi" });

    expect(mocks.findMany).toHaveBeenCalledWith({
      where: {
        isPublished: true,
        category: "catering",
        OR: [
          { name: { contains: "nasi", mode: "insensitive" } },
          { description: { contains: "nasi", mode: "insensitive" } },
        ],
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    expect(result[0].price).toBe(45000);
    expect(result[1].price).toBeNull();
  });

  it("rejects invalid published-list queries", async () => {
    await expect(listPublished({ category: "unlisted" })).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("lists all products without the publication filter", async () => {
    mocks.findMany.mockResolvedValue([{ ...baseProduct, price: "0" }]);
    const result = await listAll();
    expect(mocks.findMany).toHaveBeenCalledWith({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    expect(result[0].price).toBe(0);
  });

  it("returns a published product by slug and hides missing or draft products", async () => {
    mocks.findUnique.mockResolvedValueOnce(baseProduct);
    await expect(getBySlug("paket-nasi")).resolves.toMatchObject({ id: "p1", price: 45000 });

    mocks.findUnique.mockResolvedValueOnce({ ...baseProduct, isPublished: false });
    await expect(getBySlug("paket-nasi")).rejects.toMatchObject({ statusCode: 404 });

    mocks.findUnique.mockResolvedValueOnce(null);
    await expect(getBySlug("missing")).rejects.toMatchObject({ statusCode: 404 });
  });

  it("creates a product with defaults and applies collision suffixes", async () => {
    mocks.findUnique
      .mockResolvedValueOnce({ id: "other", slug: "paket-nasi" })
      .mockResolvedValueOnce({ id: "other-2", slug: "paket-nasi-2" })
      .mockResolvedValueOnce(null);
    mocks.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseProduct,
      ...data,
      id: "p-new",
      price: data.price,
    }));

    const result = await create({ name: "Paket Nasi", minOrder: 20 } as ProductInput, "foto.webp");

    expect(mocks.findUnique).toHaveBeenNthCalledWith(1, { where: { slug: "paket-nasi" } });
    expect(mocks.findUnique).toHaveBeenNthCalledWith(2, { where: { slug: "paket-nasi-2" } });
    expect(mocks.findUnique).toHaveBeenNthCalledWith(3, { where: { slug: "paket-nasi-3" } });
    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        name: "Paket Nasi",
        slug: "paket-nasi-3",
        category: null,
        price: null,
        description: null,
        minOrder: 20,
        calories: null,
        sortOrder: 0,
        isPublished: true,
        imageUrl: "/uploads/foto.webp",
      },
    });
    expect(result).toMatchObject({ id: "p-new", slug: "paket-nasi-3" });
  });

  it("uses a fallback slug and default image URL when creating", async () => {
    mocks.findUnique.mockResolvedValue(null);
    mocks.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...baseProduct,
      ...data,
      id: "p-new",
    }));

    await create({ name: "!!!" } as ProductInput);

    expect(mocks.findUnique).toHaveBeenCalledWith({ where: { slug: "product" } });
    expect(mocks.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ slug: "product", imageUrl: null }),
    });
  });

  it("updates a product, keeps the slug when the name is unchanged, and preserves fallbacks", async () => {
    const existing = { ...baseProduct, sortOrder: 7, isPublished: false };
    mocks.findUnique.mockResolvedValueOnce(existing);
    mocks.update.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...existing,
      ...data,
    }));

    await update("p1", { name: "Paket Nasi" } as ProductInput);

    const updateCall = mocks.update.mock.calls[0][0];
    expect(mocks.findUnique).toHaveBeenCalledOnce();
    expect(updateCall.where).toEqual({ id: "p1" });
    expect(updateCall.data).toMatchObject({
      slug: "paket-nasi",
      sortOrder: 7,
      isPublished: false,
    });
    expect(updateCall.data.imageUrl).toBeUndefined();
    expect(mocks.deleteUploadByUrl).not.toHaveBeenCalled();
  });

  it("regenerates a changed slug with collision suffixes and cleans up a replaced image", async () => {
    const existing = { ...baseProduct, id: "p1", name: "Paket Lama", slug: "paket-lama" };
    mocks.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce({ id: "other", slug: "paket-nasi" })
      .mockResolvedValueOnce({ id: "other-2", slug: "paket-nasi-2" })
      .mockResolvedValueOnce(null);
    mocks.update.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...existing,
      ...data,
    }));

    const result = await update(
      "p1",
      { name: "Paket Nasi", category: "snack", price: 50000, isPublished: true } as ProductInput,
      "baru.webp",
    );

    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: {
        name: "Paket Nasi",
        slug: "paket-nasi-3",
        category: "snack",
        price: 50000,
        description: null,
        minOrder: null,
        calories: null,
        sortOrder: existing.sortOrder,
        isPublished: true,
        imageUrl: "/uploads/baru.webp",
      },
    });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(existing.imageUrl);
    expect(result).toMatchObject({ slug: "paket-nasi-3", imageUrl: "/uploads/baru.webp" });
  });

  it("keeps the existing slug when the new name resolves to the product's own slug", async () => {
    const existing = { ...baseProduct, id: "p1", name: "Paket Lama", slug: "paket-nasi" };
    mocks.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce({ id: "p1", slug: "paket-nasi" });
    mocks.update.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...existing,
      ...data,
    }));

    const result = await update("p1", { name: "Paket Nasi" } as ProductInput);

    expect(mocks.update.mock.calls[0][0].data.slug).toBe("paket-nasi");
    expect(result).toMatchObject({ slug: "paket-nasi" });
  });

  it("returns 404 when updating or removing an unknown product", async () => {
    mocks.findUnique.mockResolvedValue(null);
    await expect(update("missing", { name: "Baru" } as ProductInput)).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(remove("missing")).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.delete).not.toHaveBeenCalled();
  });

  it("removes a product and its uploaded image", async () => {
    mocks.findUnique.mockResolvedValue(baseProduct);
    await remove("p1");
    expect(mocks.delete).toHaveBeenCalledWith({ where: { id: "p1" } });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith("/uploads/paket.webp");
  });
});
