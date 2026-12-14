import { prisma } from "../../config/database";
import { deleteUploadByUrl } from "../../lib/imageStorage";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { CertificateInput } from "./certificates.validation";

export async function list() {
  return prisma.certificate.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function create(data: CertificateInput, imageFilename: string) {
  if (!imageFilename) throw ApiError.badRequest("Image file is required");
  return prisma.certificate.create({
    data: {
      title: data.title,
      issuer: data.issuer ?? null,
      issuedYear: data.issuedYear ?? null,
      imageUrl: `/uploads/${imageFilename}`,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function update(id: string, data: CertificateInput, imageFilename?: string) {
  const existing = await prisma.certificate.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.CERTIFICATE_NOT_FOUND);

  const updated = await prisma.certificate.update({
    where: { id },
    data: {
      title: data.title,
      issuer: data.issuer ?? null,
      issuedYear: data.issuedYear ?? null,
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
  const existing = await prisma.certificate.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.CERTIFICATE_NOT_FOUND);
  await prisma.certificate.delete({ where: { id } });
  await deleteUploadByUrl(existing.imageUrl);
}
