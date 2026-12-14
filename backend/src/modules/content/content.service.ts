import { prisma } from "../../config/database";
import { deleteUploadByUrl } from "../../lib/imageStorage";
import { ContentInput } from "./content.validation";

// Single-record content table: always use this id.
const MAIN_ID = "main";

export async function get() {
  const existing = await prisma.businessProfile.findUnique({ where: { id: MAIN_ID } });
  if (existing) return existing;
  return prisma.businessProfile.create({ data: { id: MAIN_ID } });
}

export async function update(input: ContentInput) {
  const existing = await get();
  const updated = await prisma.businessProfile.update({ where: { id: MAIN_ID }, data: input });

  if (input.ownerPhotoUrl !== undefined && input.ownerPhotoUrl !== existing.ownerPhotoUrl) {
    await deleteUploadByUrl(existing.ownerPhotoUrl);
  }

  return updated;
}

export async function updateOwnerPhoto(imageFilename: string) {
  const existing = await get();
  const updated = await prisma.businessProfile.update({
    where: { id: MAIN_ID },
    data: { ownerPhotoUrl: `/uploads/${imageFilename}` },
  });

  await deleteUploadByUrl(existing.ownerPhotoUrl);
  return updated;
}
