"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <p className="font-body text-body-sm text-ink-variant">Memeriksa sesi admin...</p>
      </div>
    );
  }

  return <>{children}</>;
}
