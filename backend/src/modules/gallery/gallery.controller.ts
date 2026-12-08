import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { galleryInputSchema } from "./gallery.validation";
import * as galleryService from "./gallery.service";

function parseBody(body: unknown) {
  const parsed = galleryInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid gallery data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const items = await galleryService.list();
  sendSuccess(res, items);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw ApiError.badRequest("Image file is required");
  const data = parseBody(req.body);
  const item = await galleryService.create(data, req.file.filename);
  sendCreated(res, item, "Gallery item created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = parseBody(req.body);
  const item = await galleryService.update(req.params.id, data, req.file?.filename);
  sendSuccess(res, item, "Gallery item updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await galleryService.remove(req.params.id);
  sendNoContent(res);
});
