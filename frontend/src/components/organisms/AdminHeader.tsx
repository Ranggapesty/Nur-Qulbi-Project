"use client";

import { useEffect, useState } from "react";
import { Text } from "@/components/atoms/Text";
import { AuthUser } from "@/types/database";
import { TOKEN_STORAGE_KEY } from "@/lib/constants";

export function AdminHeader({ title }: { title: string }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { user?: AuthUser };
      if (parsed.user) setUser(parsed.user);
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b border-outline-variant/40 bg-white px-5">
      <div>
        <span className="label-caps text-brand-600">Nur&apos;Qulbi Admin</span>
        <Text variant="h4" className="text-headline-md">
          {title}
        </Text>
      </div>
      {user && (
        <div className="flex items-center gap-3">
          <span className="hidden font-body text-body-sm text-ink-variant sm:block">
            {user.username}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
            {user.username.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </header>
  );
}
