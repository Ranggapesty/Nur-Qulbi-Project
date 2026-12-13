import { prisma } from "../../config/database";
import { ContentInput } from "./content.validation";

// Single-record content table: always use this id.
const MAIN_ID = "main";

export async function get() {
  const existing = await prisma.businessProfile.findUnique({ where: { id: MAIN_ID } });
  if (existing) return existing;
  return prisma.businessProfile.create({ data: { id: MAIN_ID } });
}

export async function update(input: ContentInput) {
  await get();
  return prisma.businessProfile.update({ where: { id: MAIN_ID }, data: input });
}

export async function updateOwnerPhoto(imageFilename: string) {
  await get();
  return prisma.businessProfile.update({
    where: { id: MAIN_ID },
    data: { ownerPhotoUrl: `/uploads/${imageFilename}` },
  });
}
