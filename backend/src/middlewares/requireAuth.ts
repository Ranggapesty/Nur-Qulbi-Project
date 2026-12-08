import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../lib/jwt";
import { MESSAGES } from "../shared/constants";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ success: false, message: MESSAGES.UNAUTHORIZED });
    return;
  }

  try {
    const payload = verifyToken(header.slice(7));
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch {
    res.status(401).json({ success: false, message: MESSAGES.UNAUTHORIZED });
  }
}
