import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "../config/env";

const RESET_KEY = "admin";
const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

interface ResetEntry {
  codeHash: Buffer;
  expiresAt: number;
  failedAttempts: number;
}

const entries = new Map<string, ResetEntry>();

function hashCode(code: string): Buffer {
  return createHmac("sha256", env.JWT_SECRET).update(code).digest();
}

export function createResetCode(): string {
  const code = String(randomInt(100000, 1000000));
  entries.set(RESET_KEY, {
    codeHash: hashCode(code),
    expiresAt: Date.now() + CODE_TTL_MS,
    failedAttempts: 0,
  });
  return code;
}

export function clearResetCode(): void {
  entries.delete(RESET_KEY);
}

/** Checks the code without consuming it (used by the separate verification step). */
export function isValidResetCode(code: string): boolean {
  const entry = entries.get(RESET_KEY);
  if (!entry) return false;

  if (Date.now() > entry.expiresAt || entry.failedAttempts >= MAX_FAILED_ATTEMPTS) {
    entries.delete(RESET_KEY);
    return false;
  }

  const candidate = hashCode(code);
  if (candidate.length !== entry.codeHash.length || !timingSafeEqual(candidate, entry.codeHash)) {
    entry.failedAttempts += 1;
    if (entry.failedAttempts >= MAX_FAILED_ATTEMPTS) entries.delete(RESET_KEY);
    return false;
  }

  return true;
}

/** Consumes the code when the password is actually replaced. */
export function verifyResetCode(code: string): boolean {
  if (!isValidResetCode(code)) return false;
  entries.delete(RESET_KEY);
  return true;
}
