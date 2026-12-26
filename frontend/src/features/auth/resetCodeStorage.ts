const RESET_CODE_KEY = "nurqulbi-reset-code";

/** Keeps the verified reset code between the code page and the new-password page. */
export function saveResetCode(code: string): void {
  try {
    sessionStorage.setItem(RESET_CODE_KEY, code);
  } catch {
    // Storage unavailable — the user can still restart from the code page.
  }
}

export function readResetCode(): string | null {
  try {
    return sessionStorage.getItem(RESET_CODE_KEY);
  } catch {
    return null;
  }
}

export function clearResetCode(): void {
  try {
    sessionStorage.removeItem(RESET_CODE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
