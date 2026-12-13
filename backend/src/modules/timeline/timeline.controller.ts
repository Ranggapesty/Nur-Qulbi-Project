import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { timelineInputSchema } from "./timeline.validation";
import * as timelineService from "./timeline.service";

function parseBody(body: unknown) {
  const parsed = timelineInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid timeline data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const items = await timelineService.list();
  sendSuccess(res, items);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const item = await timelineService.create(parseBody(req.body));
  sendCreated(res, item, "Timeline event created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await timelineService.update(req.params.id, parseBody(req.body));
  sendSuccess(res, item, "Timeline event updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await timelineService.remove(req.params.id);
  sendNoContent(res);
});
