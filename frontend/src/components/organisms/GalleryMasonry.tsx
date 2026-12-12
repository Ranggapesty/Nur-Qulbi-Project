import { EmptyState } from "@/components/fragments/EmptyState";
import { Text } from "@/components/atoms/Text";
import { GalleryItem } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export interface GalleryMasonryProps {
  items: GalleryItem[];
}

export function GalleryMasonry({ items }: GalleryMasonryProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Galeri belum tersedia"
        description="Foto akan tampil setelah ditambahkan oleh admin."
      />
    );
  }

  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
      {items.map((item) => {
        const imageUrl = getMediaUrl(item.imageUrl);
        return (
          <figure key={item.id} className="group break-inside-avoid overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt={item.caption ?? "Foto galeri Nur'Qulbi"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-body text-body-sm text-ink-variant">
                  Foto tidak tersedia
                </div>
              )}
            </div>
            {item.caption && (
              <figcaption className="p-3">
                <Text variant="small">{item.caption}</Text>
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}
