import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";
import { deleteUploadByUrl } from "../../lib/imageStorage";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { slugify } from "../../shared/utils/slugify";
import { ProductInput, productListQuerySchema } from "./products.validation";

type ProductRecord = Prisma.ProductGetPayload<Record<string, never>>;

function serialize(product: ProductRecord) {
  return { ...product, price: product.price ? Number(product.price) : null };
}

function buildImageUrl(filename?: string | null): string | null {
  return filename ? `/uploads/${filename}` : null;
}

async function resolveSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name) || "product";
  let candidate = base;
  let counter = 2;

  for (;;) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

export async function listPublished(query: unknown) {
  const parsed = productListQuerySchema.safeParse(query ?? {});
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid product query", parsed.error.flatten());
  }
  const { category, search } = parsed.data;

  const where: Prisma.ProductWhereInput = { isPublished: true };
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return products.map(serialize);
}

export async function listAll() {
  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return products.map(serialize);
}

export async function getBySlug(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.isPublished) {
    throw ApiError.notFound(MESSAGES.PRODUCT_NOT_FOUND);
  }
  return serialize(product);
}

export async function create(data: ProductInput, imageFilename?: string) {
  const slug = await resolveSlug(data.name);
  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug,
      category: data.category ?? null,
      price: data.price ?? null,
      description: data.description ?? null,
      minOrder: data.minOrder ?? null,
      calories: data.calories ?? null,
      sortOrder: data.sortOrder ?? 0,
      isPublished: data.isPublished ?? true,
      imageUrl: buildImageUrl(imageFilename),
    },
  });
  return serialize(product);
}

export async function update(id: string, data: ProductInput, imageFilename?: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.PRODUCT_NOT_FOUND);

  const slug =
    data.name !== existing.name ? await resolveSlug(data.name, existing.id) : existing.slug;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      slug,
      category: data.category ?? null,
      price: data.price ?? null,
      description: data.description ?? null,
      minOrder: data.minOrder ?? null,
      calories: data.calories ?? null,
      sortOrder: data.sortOrder ?? existing.sortOrder,
      isPublished: data.isPublished ?? existing.isPublished,
      ...(imageFilename ? { imageUrl: buildImageUrl(imageFilename) } : {}),
    },
  });

  if (imageFilename) {
    await deleteUploadByUrl(existing.imageUrl);
  }

  return serialize(updated);
}

export async function remove(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.PRODUCT_NOT_FOUND);
  await prisma.product.delete({ where: { id } });
  await deleteUploadByUrl(existing.imageUrl);
}
