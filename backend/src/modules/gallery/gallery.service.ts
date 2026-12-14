import { prisma } from "../../config/database";
import { deleteUploadByUrl } from "../../lib/imageStorage";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { GalleryInput } from "./gallery.validation";

export async function list() {
  return prisma.gallery.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function create(data: GalleryInput, imageFilename: string) {
  if (!imageFilename) throw ApiError.badRequest("Image file is required");
  return prisma.gallery.create({
    data: {
      imageUrl: `/uploads/${imageFilename}`,
      caption: data.caption ?? null,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function update(id: string, data: GalleryInput, imageFilename?: string) {
  const existing = await prisma.gallery.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.GALLERY_NOT_FOUND);

  const updated = await prisma.gallery.update({
    where: { id },
    data: {
      caption: data.caption ?? existing.caption,
      sortOrder: data.sortOrder ?? existing.sortOrder,
      ...(imageFilename ? { imageUrl: `/uploads/${imageFilename}` } : {}),
    },
  });

  if (imageFilename) {
    await deleteUploadByUrl(existing.imageUrl);
  }

  return updated;
}

export async function remove(id: string) {
  const existing = await prisma.gallery.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.GALLERY_NOT_FOUND);
  await prisma.gallery.delete({ where: { id } });
  await deleteUploadByUrl(existing.imageUrl);
}
