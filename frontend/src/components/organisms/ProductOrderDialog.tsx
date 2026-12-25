"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/atoms/Icon";
import { useContent } from "@/features/content/hooks/useContent";
import { Product } from "@/types/database";
import { formatRupiah, getProductOrderUnit, getWhatsAppUrl } from "@/lib/utils";

export function ProductOrderDialog({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const minimum = Math.max(1, product.minOrder ?? 1);
  const [quantity, setQuantity] = useState(String(minimum));
  const closeRef = useRef<HTMLButtonElement>(null);
  const { content, loading, error } = useContent();
  const amount = Number(quantity);
  const validQuantity = Number.isSafeInteger(amount) && amount >= minimum;
  const unit = getProductOrderUnit(product.category);

  const quickQuantities = useMemo(
    () =>
      Array.from(new Set([minimum, minimum * 2, minimum * 5, minimum * 10])).sort(
        (a, b) => a - b
      ),
    [minimum]
  );

  const message = [
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin memesan:`,
    `Produk: ${product.name}`,
    `Jumlah: ${new Intl.NumberFormat("id-ID").format(amount)} ${unit}`,
    "",
    "Mohon informasi ketersediaan dan total harga. Terima kasih.",
  ].join("\n");
  const whatsappUrl = validQuantity
    ? getWhatsAppUrl(content?.whatsappNumber, message)
    : null;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function setSafeQuantity(value: number) {
    setQuantity(String(Math.max(minimum, value)));
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/55 p-3 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-order-title"
        className="animate-pop relative max-h-[min(90dvh,680px)] w-full max-w-md overflow-y-auto rounded-[1.5rem] border border-white/70 bg-white text-ink shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 px-5 pb-8 pt-5 text-white sm:px-6 sm:pb-10 sm:pt-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -left-8 h-32 w-32 rounded-full border border-white/15"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-[.14em] text-white/75">
                Pesan langsung
              </span>
              <h2
                id="product-order-title"
                className="mt-1.5 font-headline text-headline-md font-bold text-white"
              >
                {product.name}
              </h2>
              <p className="mt-1 font-body text-body-sm text-white/75">
                {formatRupiah(product.price)} / {unit}
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup form pemesanan"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:rotate-90 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>

        <div className="-mt-5 rounded-t-[1.5rem] bg-white px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-canvas/70 px-4 py-3">
            <div>
              <p className="font-label text-[10px] uppercase tracking-wide text-ink-variant">
                Harga
              </p>
              <p className="mt-0.5 font-mono text-mono-sm font-semibold tabular-nums text-ink">
                {formatRupiah(product.price)}
                <span className="font-body text-body-sm font-normal text-ink-variant">
                  {" "}
                  / {unit}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="font-label text-[10px] uppercase tracking-wide text-ink-variant">
                Minimal
              </p>
              <p className="mt-0.5 font-mono text-mono-sm font-semibold tabular-nums text-ink">
                {minimum} {unit}
              </p>
            </div>
          </div>

          <label
            htmlFor="order-quantity"
            className="mt-4 block font-label text-label-sm uppercase text-ink"
          >
            Jumlah ({unit})
          </label>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSafeQuantity((validQuantity ? amount : minimum) - 1)}
              aria-label={`Kurangi jumlah ${unit}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-hairline bg-white text-lg text-ink-variant transition-all duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 active:scale-95"
            >
              −
            </button>
            <input
              id="order-quantity"
              type="number"
              inputMode="numeric"
              min={minimum}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="h-11 min-w-0 flex-1 rounded-xl border border-outline-variant bg-white px-4 text-center font-mono text-body-md text-ink transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => setSafeQuantity((validQuantity ? amount : minimum) + 1)}
              aria-label={`Tambah jumlah ${unit}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-hairline bg-white text-lg text-ink-variant transition-all duration-200 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 active:scale-95"
            >
              +
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {quickQuantities.map((value) => {
              const active = validQuantity && amount === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSafeQuantity(value)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-all duration-200 active:scale-95 ${
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-hairline bg-white text-ink-variant hover:border-brand-300 hover:text-brand-700"
                  }`}
                >
                  {value} {unit}
                </button>
              );
            })}
          </div>

          {!validQuantity && (
            <p
              role="alert"
              className="mt-2.5 rounded-lg bg-red-50 px-3 py-2 font-body text-body-sm text-red-700"
            >
              Masukkan jumlah minimal {minimum} {unit}.
            </p>
          )}

          <p className="mt-4 flex items-start gap-2 rounded-xl bg-mint px-3.5 py-3 font-body text-body-sm leading-5 text-ink-variant">
            <Icon
              name="info"
              size={16}
              className="mt-0.5 shrink-0 text-brand-600"
            />
            Pesanan dilanjutkan melalui WhatsApp. Tidak ada checkout atau
            pembayaran di website.
          </p>

          {validQuantity &&
            (whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16854A] px-5 py-3.5 font-label text-label-sm uppercase text-white shadow-[0_14px_30px_-14px_rgba(22,133,74,.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#116D3D] hover:shadow-[0_18px_36px_-14px_rgba(22,133,74,.95)] active:scale-[.98]"
              >
                <Icon name="whatsapp" size={18} />
                Lanjutkan ke WhatsApp
                <Icon
                  name="arrow-right"
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            ) : (
              <p
                role={error ? "alert" : "status"}
                className="mt-4 text-center font-body text-body-sm text-ink-variant"
              >
                {loading
                  ? "Memuat informasi kontak..."
                  : error
                    ? "Informasi WhatsApp tidak dapat dimuat. Coba lagi nanti."
                    : "Nomor WhatsApp belum tersedia. Silakan hubungi admin."}
              </p>
            ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
