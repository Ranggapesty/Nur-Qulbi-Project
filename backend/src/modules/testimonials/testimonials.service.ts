import { prisma } from "../../config/database";
import { deleteUploadByUrl } from "../../lib/imageStorage";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { TestimonialInput } from "./testimonials.validation";

export async function listPublished() {
  return prisma.testimonial.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function listAll() {
  return prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function create(data: TestimonialInput, photoFilename?: string) {
  return prisma.testimonial.create({
    data: {
      name: data.name,
      event: data.event ?? null,
      rating: data.rating ?? 5,
      message: data.message,
      photoUrl: photoFilename ? `/uploads/${photoFilename}` : null,
      isPublished: data.isPublished ?? true,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function update(id: string, data: TestimonialInput, photoFilename?: string) {
  const existing = await prisma.testimonial.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.TESTIMONIAL_NOT_FOUND);

  const updated = await prisma.testimonial.update({
    where: { id },
    data: {
      name: data.name,
      event: data.event ?? null,
      rating: data.rating ?? existing.rating,
      message: data.message,
      isPublished: data.isPublished ?? existing.isPublished,
      sortOrder: data.sortOrder ?? existing.sortOrder,
      ...(photoFilename ? { photoUrl: `/uploads/${photoFilename}` } : {}),
    },
  });

  if (photoFilename) {
    await deleteUploadByUrl(existing.photoUrl);
  }

  return updated;
}

export async function remove(id: string) {
  const existing = await prisma.testimonial.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.TESTIMONIAL_NOT_FOUND);
  await prisma.testimonial.delete({ where: { id } });
  await deleteUploadByUrl(existing.photoUrl);
}
