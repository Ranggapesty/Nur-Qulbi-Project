import { prisma } from "../../config/database";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { TimelineInput } from "./timeline.validation";

export async function list() {
  return prisma.timelineEvent.findMany({
    orderBy: [{ sortOrder: "asc" }, { year: "asc" }],
  });
}

export async function create(data: TimelineInput) {
  return prisma.timelineEvent.create({
    data: {
      year: data.year,
      title: data.title,
      description: data.description ?? null,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function update(id: string, data: TimelineInput) {
  const existing = await prisma.timelineEvent.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.TIMELINE_NOT_FOUND);

  return prisma.timelineEvent.update({
    where: { id },
    data: {
      year: data.year,
      title: data.title,
      description: data.description ?? null,
      sortOrder: data.sortOrder ?? existing.sortOrder,
    },
  });
}

export async function remove(id: string) {
  const existing = await prisma.timelineEvent.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound(MESSAGES.TIMELINE_NOT_FOUND);
  await prisma.timelineEvent.delete({ where: { id } });
}
