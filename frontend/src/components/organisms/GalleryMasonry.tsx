import { EmptyState } from "@/components/fragments/EmptyState";
import { Text } from "@/components/atoms/Text";
import { GalleryItem } from "@/types/database";

export interface GalleryMasonryProps {
  items: GalleryItem[];
}

export function GalleryMasonry({ items }: GalleryMasonryProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Gallery is empty"
        description="Photos will appear here once uploaded."
      />
    );
  }

  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
      {items.map((item) => (
        <figure key={item.id} className="group break-inside-avoid overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.caption ?? "Gallery photo"}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          </div>
          {item.caption && (
            <figcaption className="p-3">
              <Text variant="small">{item.caption}</Text>
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
