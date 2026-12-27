"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/atoms/Icon";
import { authApi } from "../services/authApi";
import { clearSession, getStoredToken } from "@/lib/authSession";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return () => {
        active = false;
      };
    }

    authApi
      .me()
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        clearSession();
        if (active) router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-4">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-100/70 blur-3xl"
        />
        <div className="relative flex animate-reveal-up flex-col items-center gap-4 text-center">
          <span className="relative grid h-16 w-16 place-items-center rounded-lg bg-white text-brand-600 shadow-soft ring-1 ring-brand-100">
            <Icon name="shield" size={26} />
            <span
              aria-hidden
              className="absolute inset-0 animate-spin rounded-lg border-2 border-transparent border-t-brand-500"
            />
          </span>
          <div>
            <p className="font-title text-title-sm text-ink">Memeriksa sesi admin...</p>
            <p className="mt-1 font-body text-body-sm text-ink-variant">
              Menyiapkan panel pengelolaan
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
