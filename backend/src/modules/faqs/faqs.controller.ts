import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { faqInputSchema } from "./faqs.validation";
import * as faqsService from "./faqs.service";

function parseBody(body: unknown) {
  const parsed = faqInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid FAQ data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const items = await faqsService.list();
  sendSuccess(res, items);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const item = await faqsService.create(parseBody(req.body));
  sendCreated(res, item, "FAQ created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await faqsService.update(req.params.id, parseBody(req.body));
  sendSuccess(res, item, "FAQ updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await faqsService.remove(req.params.id);
  sendNoContent(res);
});
