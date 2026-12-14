"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { ImageLightbox, LightboxItem } from "@/components/molecules/ImageLightbox";
import { GalleryItem } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export interface GalleryMasonryProps {
  items: GalleryItem[];
}

export function GalleryMasonry({ items }: GalleryMasonryProps) {
  const [index, setIndex] = useState<number | null>(null);

  const lightboxItems = useMemo<LightboxItem[]>(
    () =>
      items.flatMap<LightboxItem>((item) => {
        const src = getMediaUrl(item.imageUrl);
        if (!src) return [];
        return [
          {
            src,
            alt: item.caption ?? "Foto galeri Nur'Qulbi",
            caption: item.caption,
          },
        ];
      }),
    [items]
  );

  if (items.length === 0) {
    return (
      <EmptyState
        title="Galeri belum tersedia"
        description="Foto akan tampil setelah ditambahkan oleh admin."
      />
    );
  }

  return (
    <>
      <div className="columns-1 gap-3 sm:columns-2 md:gap-4 lg:columns-3 [&>*]:mb-3 md:[&>*]:mb-4">
        {items.map((item, itemIndex) => {
          const imageUrl = getMediaUrl(item.imageUrl);
          return (
            <figure
              key={item.id}
              className="group break-inside-avoid overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft transition-all duration-300 hover:border-brand-200 hover:shadow-soft-lg"
            >
              <button
                type="button"
                disabled={!imageUrl}
                onClick={() => imageUrl && setIndex(itemIndex)}
                aria-label={item.caption ? `Perbesar: ${item.caption}` : "Perbesar gambar"}
                className="block w-full text-left"
              >
                <div className="relative overflow-hidden bg-warmstone">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={item.imageUrl}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      alt={item.caption ?? "Foto galeri Nur'Qulbi"}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center font-body text-body-sm text-ink-variant">
                      Foto tidak tersedia
                    </div>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute bottom-3 right-3 grid h-8 w-8 translate-y-2 place-items-center rounded-full bg-white/95 text-brand-700 opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <Icon name="search" size={15} />
                  </span>
                </div>
                {item.caption && (
                  <figcaption className="p-3 font-body text-body-sm text-ink-variant">
                    {item.caption}
                  </figcaption>
                )}
              </button>
            </figure>
          );
        })}
      </div>

      {index !== null && lightboxItems.length > 0 && (
        <ImageLightbox
          items={lightboxItems}
          index={Math.min(index, lightboxItems.length - 1)}
          onClose={() => setIndex(null)}
          onNavigate={setIndex}
        />
      )}
    </>
  );
}
