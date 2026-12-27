import { Request, Response, NextFunction } from "express";
import { ApiError } from "../shared/utils/ApiError";
import { sendError } from "../shared/utils/response";
import { logger } from "../lib/logger";
import { isDevelopment } from "../config/env";

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    sendError(res, err.message, err.statusCode, err.details);
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    sendError(res, "Invalid JSON payload", 400);
    return;
  }

  // Prisma known errors
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "P2002") {
      sendError(res, "A record with the same unique value already exists", 409);
      return;
    }
    if (code === "P2025") {
      sendError(res, "Record not found", 404);
      return;
    }
  }

  // Multer errors
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "LIMIT_FILE_SIZE") {
      sendError(res, "Image must be smaller than 5MB", 400);
      return;
    }
  }

  logger.error("Unhandled error", {
    message: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
    path: `${req.method} ${req.originalUrl}`,
  });

  sendError(
    res,
    isDevelopment && err instanceof Error ? err.message : "Internal server error",
    500
  );
}
