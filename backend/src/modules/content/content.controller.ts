import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { contentSchema } from "./content.validation";
import * as contentService from "./content.service";

export const get = asyncHandler(async (_req: Request, res: Response) => {
  const content = await contentService.get();
  sendSuccess(res, content);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const parsed = contentSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid content data", parsed.error.flatten());
  }

  const updated = await contentService.update(parsed.data);
  sendSuccess(res, updated, "Content updated");
});

export const uploadOwnerPhoto = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw ApiError.badRequest("Image file is required");
  const updated = await contentService.updateOwnerPhoto(req.file.filename);
  sendSuccess(res, updated, "Owner photo updated");
});
