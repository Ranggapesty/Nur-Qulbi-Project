import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import {
  inquiryInputSchema,
  inquiryListQuerySchema,
  inquiryStatusSchema,
} from "./inquiries.validation";
import * as inquiriesService from "./inquiries.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const parsed = inquiryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid inquiry data", parsed.error.flatten());
  }

  // Honeypot: bots fill the hidden "website" field.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    throw ApiError.badRequest("Spam detected");
  }

  const inquiry = await inquiriesService.create(parsed.data);
  sendCreated(res, inquiry, "Terima kasih! Tim kami akan menghubungi Anda.");
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const parsed = inquiryListQuerySchema.safeParse(req.query ?? {});
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid inquiry query", parsed.error.flatten());
  }
  const items = await inquiriesService.list(parsed.data.status);
  sendSuccess(res, items);
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const parsed = inquiryStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid inquiry status", parsed.error.flatten());
  }
  const item = await inquiriesService.updateStatus(req.params.id, parsed.data.status);
  sendSuccess(res, item, "Inquiry status updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await inquiriesService.remove(req.params.id);
  sendNoContent(res);
});
