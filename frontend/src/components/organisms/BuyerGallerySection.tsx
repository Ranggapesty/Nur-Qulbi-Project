import { GalleryMasonry } from "@/components/organisms/GalleryMasonry";
import { GalleryItem } from "@/types/database";

export function BuyerGallerySection({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;

  return (
    <section
      id="galeri"
      aria-labelledby="gallery-title"
      className="relative overflow-hidden bg-[#F6F5EF] px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="relative mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Galeri pembeli
          </span>
          <h2
            id="gallery-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Momen nyata dari pelanggan
          </h2>
          <p className="mt-4 font-body text-body-md leading-7 text-ink-variant">
            Dokumentasi pesanan dan acara yang telah kami layani.
          </p>
        </header>

        <div className="mt-10">
          <GalleryMasonry items={items} />
        </div>
      </div>
    </section>
  );
}
