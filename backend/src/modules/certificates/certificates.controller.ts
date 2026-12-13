import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { certificateInputSchema } from "./certificates.validation";
import * as certificatesService from "./certificates.service";

function parseBody(body: unknown) {
  const parsed = certificateInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid certificate data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const items = await certificatesService.list();
  sendSuccess(res, items);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw ApiError.badRequest("Image file is required");
  const item = await certificatesService.create(parseBody(req.body), req.file.filename);
  sendCreated(res, item, "Certificate created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await certificatesService.update(
    req.params.id,
    parseBody(req.body),
    req.file?.filename
  );
  sendSuccess(res, item, "Certificate updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await certificatesService.remove(req.params.id);
  sendNoContent(res);
});
