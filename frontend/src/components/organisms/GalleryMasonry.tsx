"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { ImageLightbox, LightboxItem } from "@/components/molecules/ImageLightbox";
import { GalleryItem } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export const GALLERY_ASPECTS = [
  "aspect-[4/5]",
  "aspect-[4/3]",
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[5/4]",
  "aspect-[4/5]",
] as const;

export interface GalleryMasonryProps {
  items: GalleryItem[];
  priorityCount?: number;
}

export function GalleryMasonry({ items, priorityCount = 0 }: GalleryMasonryProps) {
  const [index, setIndex] = useState<number | null>(null);

  const lightboxIndexById = useMemo(() => {
    const map = new Map<string, number>();
    let nextIndex = 0;
    for (const item of items) {
      if (getMediaUrl(item.imageUrl)) {
        map.set(item.id, nextIndex);
        nextIndex += 1;
      }
    }
    return map;
  }, [items]);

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
          const aspectClass = GALLERY_ASPECTS[itemIndex % GALLERY_ASPECTS.length];
          const isPriority = itemIndex < priorityCount;
          return (
            <figure
              key={item.id}
              data-spotlight
              className="spotlight-card group break-inside-avoid rounded-2xl border border-hairline bg-white shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft-lg"
            >
              <button
                type="button"
                disabled={!imageUrl}
                onClick={() => {
                  if (!imageUrl) return;
                  setIndex(lightboxIndexById.get(item.id) ?? null);
                }}
                aria-label={item.caption ? `Perbesar: ${item.caption}` : "Perbesar gambar"}
                className="block w-full text-left disabled:cursor-default"
              >
                <div className="relative overflow-hidden rounded-t-2xl bg-warmstone">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={item.imageUrl}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      alt={item.caption ?? "Foto galeri Nur'Qulbi"}
                      className={`${aspectClass} w-full object-cover transition-transform duration-700 ease-surface-enter group-hover:scale-[1.07]`}
                      loading={isPriority ? "eager" : "lazy"}
                      fetchPriority={isPriority && itemIndex === 0 ? "high" : undefined}
                    />
                  ) : (
                    <div
                      className={`${aspectClass} grid w-full place-items-center font-body text-body-sm text-ink-variant`}
                    >
                      Foto tidak tersedia
                    </div>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-white/95 text-brand-700 opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <Icon name="search" size={15} />
                  </span>
                </div>
                {item.caption && (
                  <figcaption className="flex items-center justify-between gap-2 p-3.5 font-body text-body-sm text-ink-variant">
                    <span>{item.caption}</span>
                    <Icon
                      name="arrow-right"
                      size={13}
                      className="shrink-0 -rotate-45 text-brand-500 opacity-0 transition-all duration-300 group-hover:rotate-0 group-hover:opacity-100"
                    />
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
