import { prisma } from "../../config/database";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { FaqInput } from "./faqs.validation";

export async function list() {
  return prisma.faqItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function create(data: FaqInput) {
  return prisma.faqItem.create({
    data: {
      question: data.question,
      answer: data.answer,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function update(id: string, data: FaqInput) {
  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.FAQ_NOT_FOUND);

  return prisma.faqItem.update({
    where: { id },
    data: {
      question: data.question,
      answer: data.answer,
      sortOrder: data.sortOrder ?? existing.sortOrder,
    },
  });
}

export async function remove(id: string) {
  const existing = await prisma.faqItem.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.FAQ_NOT_FOUND);
  await prisma.faqItem.delete({ where: { id } });
}
