import { Request, Response, NextFunction } from "express";
import { isCurrentToken, verifyToken } from "../lib/jwt";
import { MESSAGES } from "../shared/constants";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ success: false, message: MESSAGES.UNAUTHORIZED });
    return;
  }

  try {
    const token = header.slice(7);
    const payload = verifyToken(token);
    if (!isCurrentToken(token)) {
      res.status(401).json({ success: false, message: MESSAGES.UNAUTHORIZED });
      return;
    }
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch {
    res.status(401).json({ success: false, message: MESSAGES.UNAUTHORIZED });
  }
}
