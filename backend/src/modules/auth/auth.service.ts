import { prisma } from "../../config/database";
import { comparePassword } from "../../lib/bcrypt";
import { signToken } from "../../lib/jwt";
import { ApiError } from "../../shared/utils/ApiError";
import { MESSAGES } from "../../shared/constants";
import { LoginInput } from "./auth.validation";

export interface AuthResult {
  token: string;
  user: { id: string; username: string };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const admin = await prisma.admin.findUnique({ where: { username: input.username } });

  if (!admin || !(await comparePassword(input.password, admin.passwordHash))) {
    throw ApiError.unauthorized(MESSAGES.INVALID_CREDENTIALS);
  }

  const user = { id: admin.id, username: admin.username };
  return { token: signToken(user), user };
}
