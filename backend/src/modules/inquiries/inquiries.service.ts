import { prisma } from "../../config/database";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { InquiryInput } from "./inquiries.validation";

export async function create(data: InquiryInput) {
  return prisma.inquiry.create({
    data: {
      name: data.name,
      phone: data.phone,
      productName: data.productName ?? null,
      quantity: data.quantity ?? null,
      eventDate: data.eventDate ?? null,
      message: data.message ?? null,
      source: data.source?.trim() || "landing",
      status: "new",
    },
  });
}

export async function list(status?: string) {
  return prisma.inquiry.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

export async function updateStatus(id: string, status: string) {
  const existing = await prisma.inquiry.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.INQUIRY_NOT_FOUND);

  return prisma.inquiry.update({ where: { id }, data: { status } });
}

export async function remove(id: string) {
  const existing = await prisma.inquiry.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.INQUIRY_NOT_FOUND);
  await prisma.inquiry.delete({ where: { id } });
}
