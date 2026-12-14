"use client";

import { useEffect } from "react";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { formatRupiah, getMediaUrl } from "@/lib/utils";
import { useDetailModal } from "@/features/showcase/detailModal";

function toDishList(description: string | null): string[] {
  if (!description) return ["Hubungi kami untuk info menu lengkap."];
  const parts = description
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [description];
}

export function ProductDetailModal() {
  const { product, close } = useDetailModal();

  useEffect(() => {
    if (!product) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, close]);

  if (!product) return null;

  const dishes = toDishList(product.description);
  const imageUrl = getMediaUrl(product.imageUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Detail menu"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-gutter-md md:p-gutter-lg"
      onClick={close}
    >
      <div
        className="w-full md:max-w-md lg:max-w-lg rounded-xl bg-white text-ink p-gutter-md md:p-gutter-lg lg:p-gutter-xl shadow-2xl flex flex-col gap-gutter-md lg:gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <div className="dish-3d w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 overflow-hidden rounded-full ring-2 ring-brand-600 bg-white shrink-0">
              {imageUrl ? (
                <ResponsiveImage
                  src={imageUrl}
                  mediaPath={product.imageUrl}
                  sizes="80px"
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-mint text-brand-600">
                  <Icon name="image" size={28} />
                </div>
              )}
            </div>
            <div>
              <span className="font-label text-label-sm uppercase text-brand-600">Detail Sajian</span>
              <h2 className="font-headline text-title-md md:text-headline-md text-ink">
                {product.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup detail menu"
            className="w-8 h-8 lg:w-9 lg:h-9 rounded-full hover:bg-warmstone inline-flex items-center justify-center shrink-0"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="rounded-lg bg-warmstone p-gutter-md flex flex-col gap-gutter-xs">
          {dishes.map((dish) => (
            <div key={dish} className="flex items-center gap-gutter-sm font-body text-body-sm md:text-body-md text-ink">
              <Icon name="check-circle" size={18} className="text-brand-600" />
              <span>{dish}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
          <span className="font-headline text-title-md md:text-headline-md tabular-nums text-brand-600">
            Harga: {formatRupiah(product.price)}
          </span>
          <button
            type="button"
            onClick={close}
            className="rounded-full bg-brand-600 text-white px-gutter-md lg:px-gutter-lg py-gutter-sm font-label text-label-sm uppercase hover:bg-brand-700 transition-colors duration-state-change"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
