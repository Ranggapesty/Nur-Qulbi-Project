import { Request, Response } from "express";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { sendSuccess, sendCreated, sendNoContent } from "../../shared/utils/response";
import { ApiError } from "../../shared/utils/ApiError";
import { productInputSchema } from "./products.validation";
import * as productsService from "./products.service";
import { getCatalogUpdatedAt } from "./catalogVersion";

function parseBody(body: unknown) {
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    throw ApiError.badRequest("Invalid product data", parsed.error.flatten());
  }
  return parsed.data;
}

export const list = asyncHandler(async (req: Request, res: Response) => {
  const products = await productsService.listPublished(req.query);
  sendSuccess(res, products);
});

export const listAll = asyncHandler(async (_req: Request, res: Response) => {
  const products = await productsService.listAll();
  sendSuccess(res, products);
});

export const detail = asyncHandler(async (req: Request, res: Response) => {
  const product = await productsService.getBySlug(req.params.slug);
  sendSuccess(res, product);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = parseBody(req.body);
  const product = await productsService.create(data, req.file?.filename);
  sendCreated(res, product, "Product created");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const data = parseBody(req.body);
  const product = await productsService.update(req.params.id, data, req.file?.filename);
  sendSuccess(res, product, "Product updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await productsService.remove(req.params.id);
  sendNoContent(res);
});

export const catalogVersion = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, { updatedAt: getCatalogUpdatedAt() });
});
