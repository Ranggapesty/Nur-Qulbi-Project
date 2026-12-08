"use client";

import { useCallback, useEffect, useState } from "react";
import { authApi } from "../services/authApi";
import { AuthUser } from "@/types/database";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";

interface StoredSession {
  token?: string;
  user?: AuthUser;
}

function readSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const session = readSession();
    if (!session?.token) {
      setChecking(false);
      return;
    }
    setUser(session.user ?? null);
    setChecking(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await authApi.login(username, password);
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    checking,
    login,
    logout,
  };
}
