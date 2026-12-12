"use client";

import { useEffect, useState } from "react";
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
  const { content, loading, error } = useContent();
  const amount = Number(quantity);
  const validQuantity = Number.isSafeInteger(amount) && amount >= minimum;
  const unit = getProductOrderUnit(product.category);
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
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 text-ink shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-brand-600">
              Pesan langsung
            </span>
            <h2 id="product-order-title" className="mt-2 font-headline text-headline-md">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pemesanan"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-warmstone"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between border-y border-outline-variant/50 py-3 font-body text-body-sm">
          <span className="text-ink-variant">Harga</span>
          <span className="font-mono text-ink">{formatRupiah(product.price)}</span>
        </div>

        <label htmlFor="order-quantity" className="mt-5 block font-label text-label-sm text-ink">
          Jumlah ({unit})
        </label>
        <input
          id="order-quantity"
          type="number"
          inputMode="numeric"
          min={minimum}
          step={1}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          className="mt-2 w-full rounded-lg border border-outline-variant px-4 py-3 font-mono text-mono-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        {product.minOrder != null && (
          <p className="mt-2 font-body text-body-sm text-ink-variant">
            Minimal pesanan: {product.minOrder} {unit}
          </p>
        )}
        {!validQuantity && (
          <p role="alert" className="mt-2 font-body text-body-sm text-red-700">
            Masukkan jumlah minimal {minimum} {unit}.
          </p>
        )}

        <p className="mt-5 rounded-lg bg-mint px-4 py-3 font-body text-body-sm text-ink-variant">
          Pesanan akan dilanjutkan melalui WhatsApp. Tidak ada checkout atau pembayaran di
          website.
        </p>

        {validQuantity &&
          (whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm uppercase tracking-widest text-white transition-colors hover:bg-brand-700"
            >
              <Icon name="whatsapp" size={18} />
              Lanjutkan ke WhatsApp
            </a>
          ) : (
            <p role={error ? "alert" : "status"} className="mt-5 text-center font-body text-body-sm text-ink-variant">
              {loading
                ? "Memuat informasi kontak..."
                : error
                  ? "Informasi WhatsApp tidak dapat dimuat. Coba lagi nanti."
                  : "Nomor WhatsApp belum tersedia. Silakan hubungi admin."}
            </p>
          ))}
      </div>
    </div>
  );
}
