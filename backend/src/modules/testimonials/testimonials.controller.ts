import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { testimonialInputSchema } from "./testimonials.validation";
import * as testimonialsService from "./testimonials.service";

function parseBody(body: unknown) {
  const parsed = testimonialInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid testimonial data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const items = await testimonialsService.listPublished();
  sendSuccess(res, items);
});

export const adminList = asyncHandler(async (_req: Request, res: Response) => {
  const items = await testimonialsService.listAll();
  sendSuccess(res, items);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const item = await testimonialsService.create(parseBody(req.body), req.file?.filename);
  sendCreated(res, item, "Testimonial created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await testimonialsService.update(
    req.params.id,
    parseBody(req.body),
    req.file?.filename
  );
  sendSuccess(res, item, "Testimonial updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await testimonialsService.remove(req.params.id);
  sendNoContent(res);
});
