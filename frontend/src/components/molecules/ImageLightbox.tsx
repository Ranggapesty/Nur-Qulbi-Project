"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/atoms/Icon";

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string | null;
}

export interface ImageLightboxProps {
  items: LightboxItem[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function ImageLightbox({ items, index, onClose, onNavigate }: ImageLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && items.length > 1) {
        onNavigate((index + 1) % items.length);
      }
      if (event.key === "ArrowLeft" && items.length > 1) {
        onNavigate((index - 1 + items.length) % items.length);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [index, items.length, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-full w-full max-w-4xl flex-col items-center"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup gambar"
          className="focus-ring absolute -top-1 right-0 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-ink shadow-soft transition-transform duration-200 hover:scale-105 sm:-right-3 sm:-top-3"
        >
          <Icon name="close" size={18} />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt={item.alt}
          className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
        />

        {(item.caption || items.length > 1) && (
          <div className="mt-3 flex w-full items-center justify-between gap-4 rounded-xl bg-white/10 px-4 py-2.5 text-white">
            <p className="font-body text-body-sm">{item.caption ?? item.alt}</p>
            {items.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate((index - 1 + items.length) % items.length)}
                  aria-label="Gambar sebelumnya"
                  className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
                >
                  <Icon name="chevron-left" size={18} />
                </button>
                <span className="font-mono text-mono-sm tabular-nums text-white/80">
                  {index + 1}/{items.length}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate((index + 1) % items.length)}
                  aria-label="Gambar berikutnya"
                  className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
                >
                  <Icon name="chevron-right" size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
