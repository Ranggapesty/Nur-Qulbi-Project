import { Request, Response, NextFunction } from "express";
import { bumpCatalogUpdatedAt } from "../modules/products/catalogVersion";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function isExcluded(req: Request): boolean {
  // Public / non-content mutations that should not trigger website refresh notice.
  if (req.path === "/api/auth/login") return true;
  if (req.path === "/api/auth/logout") return true;
  if (req.method === "POST" && req.path === "/api/inquiries") return true;
  return false;
}

export function catalogVersionBump(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method)) {
    next();
    return;
  }

  if (isExcluded(req)) {
    next();
    return;
  }

  res.on("finish", () => {
    if (res.statusCode >= 200 && res.statusCode < 400) {
      bumpCatalogUpdatedAt();
    }
  });

  next();
}
