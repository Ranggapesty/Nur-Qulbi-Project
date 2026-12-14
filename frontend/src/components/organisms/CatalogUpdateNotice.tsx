"use client";

import { useEffect, useRef, useState } from "react";
import { productsApi } from "@/features/products/services/productsApi";
import { Icon } from "@/components/atoms/Icon";

const POLL_MS = 15000;

export function CatalogUpdateNotice() {
  const [hasUpdate, setHasUpdate] = useState(false);
  const knownVersionRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const data = await productsApi.catalogVersion();
        if (cancelled) return;
        const next = data.updatedAt;
        if (knownVersionRef.current === null) {
          knownVersionRef.current = next;
          return;
        }
        if (next !== knownVersionRef.current) {
          setHasUpdate(true);
        }
      } catch {
        // Ignore polling errors (network hiccups shouldn't disturb the page).
      }
    }

    void check();
    const id = window.setInterval(() => {
      void check();
    }, POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  if (!hasUpdate) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[70] flex justify-center px-4 pt-4">
      <div
        role="status"
        aria-live="polite"
        className="flex w-full max-w-xl items-center justify-between gap-3 rounded-xl border border-brand-200 bg-white px-4 py-3 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <Icon name="info" size={18} />
          </span>
          <p className="font-body text-body-sm text-ink">
            Refresh laman untuk melihat perubahan
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="shrink-0 rounded-full bg-brand-600 px-4 py-2 font-label text-label-sm uppercase text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-300"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
