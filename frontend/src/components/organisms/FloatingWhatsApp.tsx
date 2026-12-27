"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { cn, getWhatsAppUrl } from "@/lib/utils";

export function FloatingWhatsApp({
  businessName,
  whatsappNumber,
}: {
  businessName: string;
  whatsappNumber: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    `Halo ${businessName}, saya ingin bertanya tentang menu.`
  );

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    if (!rendered) return;
    const timeout = window.setTimeout(() => setRendered(false), 280);
    return () => window.clearTimeout(timeout);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const topics = ["Menu & ketersediaan", "Pesanan acara", "Konsultasi jumlah"];

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
      {rendered && (
        <aside
          id="floating-whatsapp-panel"
          role="dialog"
          aria-label="Hubungi kami melalui WhatsApp"
          aria-hidden={!open}
          className={cn(
            "absolute bottom-[calc(100%+0.9rem)] right-0 w-[min(20.5rem,calc(100vw-2.5rem))] origin-bottom-right overflow-hidden rounded-[1.35rem] border border-white/70 bg-white shadow-[0_24px_70px_-24px_rgba(0,48,30,.45)] transition-all duration-300 ease-surface-enter motion-reduce:transition-none",
            open
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-3 scale-95 opacity-0"
          )}
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-[#169B57] via-[#16854A] to-[#0D5A32] px-4 pb-7 pt-4 text-white">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-12 left-10 h-24 w-24 rounded-full border border-white/15"
            />
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <Icon name="whatsapp" size={23} />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#16854A] bg-[#8CF0AE]" />
                </span>
                <div className="min-w-0">
                  <p className="font-label text-[10px] uppercase tracking-[.16em] text-white/70">
                    Layanan WhatsApp
                  </p>
                  <p className="truncate font-headline text-title-md font-bold text-white">
                    {businessName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup informasi WhatsApp"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>

          <div className="-mt-3 rounded-t-[1.2rem] bg-white px-4 pb-4 pt-4">
            <p className="font-headline text-title-md font-bold text-ink">
              Ada yang bisa dibantu?
            </p>
            <p className="mt-1.5 font-body text-body-sm leading-5 text-ink-variant">
              Tanyakan menu, ketersediaan, atau kebutuhan acara langsung
              kepada admin kami.
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center gap-1 rounded-full bg-warmstone px-2.5 py-1 font-body text-[11px] text-ink-variant"
                >
                  <Icon name="check" size={11} className="text-[#16854A]" />
                  {topic}
                </span>
              ))}
            </div>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16854A] px-4 py-3 font-label text-label-sm uppercase text-white shadow-[0_14px_28px_-14px_rgba(22,133,74,.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#116D3D] hover:shadow-[0_18px_34px_-14px_rgba(22,133,74,.95)] active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16854A]"
              >
                <Icon name="whatsapp" size={18} />
                Mulai chat
                <Icon
                  name="arrow-right"
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            ) : (
              <p className="mt-4 rounded-xl bg-warmstone px-3 py-2.5 font-body text-body-sm text-ink-variant">
                Nomor WhatsApp belum tersedia.
              </p>
            )}

            <p className="mt-2.5 flex items-center justify-center gap-1.5 font-body text-[11px] text-ink-variant">
              <Icon name="verified" size={12} className="text-brand-500" />
              Terhubung langsung ke admin
            </p>
          </div>
        </aside>
      )}

      <div className="group relative">
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/30 transition-opacity duration-300 motion-safe:animate-ping",
            open && "opacity-0"
          )}
        />
        <button
          type="button"
          aria-label={open ? "Tutup WhatsApp" : "Buka WhatsApp"}
          aria-expanded={open}
          aria-controls="floating-whatsapp-panel"
          onClick={() => setOpen((value) => !value)}
          className={cn(
            "relative grid h-14 w-14 place-items-center overflow-hidden rounded-full text-white shadow-[0_12px_30px_-8px_rgba(22,133,74,.7)] transition-all duration-300 ease-surface-enter focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16854A] md:h-16 md:w-16",
            open
              ? "scale-105 bg-gradient-to-br from-[#116D3D] to-[#0B4F2C] shadow-[0_16px_36px_-10px_rgba(22,133,74,.85)]"
              : "bg-gradient-to-br from-[#1CA35A] to-[#116D3D] hover:-translate-y-0.5 hover:scale-110 hover:shadow-[0_18px_40px_-10px_rgba(22,133,74,.8)] active:scale-95"
          )}
        >
          <Icon
            name="whatsapp"
            size={28}
            className={cn(
              "absolute transition-all duration-300 ease-surface-enter",
              open
                ? "rotate-90 scale-50 opacity-0"
                : "rotate-0 scale-100 opacity-100"
            )}
          />
          <Icon
            name="close"
            size={25}
            className={cn(
              "absolute transition-all duration-300 ease-surface-enter",
              open
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-50 opacity-0"
            )}
          />
        </button>
        <span
          className={cn(
            "pointer-events-none absolute bottom-1/2 right-[calc(100%+0.75rem)] translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-2 font-label text-label-sm text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-x-1 group-hover:opacity-100 group-focus-within:opacity-100",
            open && "hidden"
          )}
        >
          Chat WhatsApp
        </span>
      </div>
    </div>
  );
}
