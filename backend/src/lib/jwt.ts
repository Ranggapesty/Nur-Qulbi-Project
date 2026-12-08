import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { ApiError } from "../shared/utils/ApiError";
import { AuthUser } from "../shared/types/request";

export interface JwtPayload extends AuthUser {
  sub: string;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, id: user.id, username: user.username },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
}

export function verifyToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    if (!decoded.sub || !decoded.username) {
      throw ApiError.unauthorized("Invalid token payload");
    }
    return { sub: decoded.sub, id: decoded.id as string, username: decoded.username };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw ApiError.unauthorized("Invalid or expired token");
  }
}
