import { TOKEN_STORAGE_KEY } from "@/lib/constants";
import { AuthUser } from "@/types/database";

export interface StoredSession {
  token: string;
  user?: AuthUser;
}

export function readSession(): StoredSession | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredSession> | null;
    if (parsed && typeof parsed.token === "string" && parsed.token) {
      return { token: parsed.token, user: parsed.user };
    }
    return null;
  } catch {
    // Support sessions stored as a raw JWT by earlier versions.
    return { token: raw };
  }
}

export function getStoredToken(): string | null {
  return readSession()?.token ?? null;
}

export function saveSession(token: string, user?: AuthUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({ token, user }));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}
