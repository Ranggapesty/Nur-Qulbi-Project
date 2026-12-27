"use client";

import { useState } from "react";
import { Icon } from "@/components/atoms/Icon";

export function LazyMapEmbed({ src, title }: { src: string; title: string }) {
  const [active, setActive] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-white/10 p-1">
      {active ? (
        <iframe
          title={title}
          src={src}
          className="h-44 w-full rounded-lg border-0 transition-all duration-500 hover:brightness-[1.03] sm:h-48"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="focus-ring flex h-44 w-full flex-col items-center justify-center gap-2 rounded-lg bg-white/5 p-6 text-center transition-colors duration-300 hover:bg-white/10 sm:h-48"
        >
          <Icon name="map" size={28} className="text-brand-100" />
          <span className="font-label text-label-sm uppercase tracking-[.12em] text-brand-100">
            Tampilkan peta
          </span>
          <span className="max-w-xs font-body text-body-sm text-white/90">
            Peta hanya dimuat saat Anda memerlukannya.
          </span>
        </button>
      )}
    </div>
  );
}
