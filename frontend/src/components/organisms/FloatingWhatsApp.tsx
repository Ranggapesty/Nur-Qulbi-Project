"use client";

import { useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { getWhatsAppUrl } from "@/lib/utils";

export function FloatingWhatsApp({
  businessName,
  whatsappNumber,
}: {
  businessName: string;
  whatsappNumber: string | null;
}) {
  const [open, setOpen] = useState(false);
  const whatsappUrl = getWhatsAppUrl(
    whatsappNumber,
    `Halo ${businessName}, saya ingin bertanya tentang menu.`
  );

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <aside
          role="dialog"
          aria-label="Hubungi kami melalui WhatsApp"
          className="absolute bottom-[calc(100%+1rem)] right-0 w-[min(19rem,calc(100vw-2.5rem))] origin-bottom-right rounded-2xl border border-outline-variant/70 bg-white p-5 shadow-[0_20px_60px_-20px_rgba(0,40,25,.35)]"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup informasi WhatsApp"
            className="absolute right-3 top-3 rounded-full p-1 text-ink-variant transition-colors hover:bg-warmstone hover:text-ink"
          >
            <Icon name="close" size={18} />
          </button>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#E8F7EE] text-[#16854A]">
              <Icon name="whatsapp" size={22} />
            </span>
            <div>
              <p className="font-headline text-title-md text-ink">Ada yang bisa dibantu?</p>
              <p className="mt-1 font-body text-body-sm text-ink-variant">{businessName}</p>
            </div>
          </div>
          <p className="mt-4 rounded-xl bg-warmstone px-4 py-3 font-body text-body-sm leading-5 text-ink-variant">
            Tanyakan menu, jumlah pesanan, atau kebutuhan acara langsung kepada kami.
          </p>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16854A] px-4 py-3 font-label text-label-sm uppercase tracking-wider text-white transition-colors hover:bg-[#116D3D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16854A]"
            >
              Mulai chat
              <Icon name="arrow-right" size={16} />
            </a>
          ) : (
            <p className="mt-4 font-body text-body-sm text-ink-variant">
              Nomor WhatsApp belum tersedia.
            </p>
          )}
        </aside>
      )}

      <div className="group relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/30 motion-safe:animate-ping"
        />
        <button
          type="button"
          aria-label={open ? "Tutup WhatsApp" : "Buka WhatsApp"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="relative grid h-14 w-14 place-items-center rounded-full bg-[#16854A] text-white shadow-[0_12px_30px_-8px_rgba(22,133,74,.7)] transition-transform duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16854A] md:h-16 md:w-16"
        >
          <Icon name={open ? "close" : "whatsapp"} size={28} />
        </button>
        <span className="pointer-events-none absolute bottom-1/2 right-[calc(100%+0.75rem)] translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-2 font-label text-label-sm text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-x-1 group-hover:opacity-100 group-focus-within:opacity-100">
          Chat WhatsApp
        </span>
      </div>
    </div>
  );
}
