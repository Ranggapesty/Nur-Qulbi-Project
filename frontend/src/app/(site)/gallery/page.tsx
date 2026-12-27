import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { GalleryMasonry } from "@/components/organisms/GalleryMasonry";
import { Icon } from "@/components/atoms/Icon";
import { getPublicGallery } from "@/features/landing/server";

export default async function GalleryPage() {
  const { items, error } = await getPublicGallery();

  return (
    <>
      <PageBanner
        title="Galeri"
        description="Dokumentasi produk dan kegiatan Nur'Qulbi."
      />

      <Container className="py-8 md:py-10">
        {error ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-10 text-center"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-red-600 shadow-soft">
              <Icon name="info" size={20} />
            </span>
            <div>
              <p className="font-headline text-title-md font-bold text-ink">
                Galeri gagal dimuat
              </p>
              <p className="mt-1 font-body text-body-sm text-red-700">{error}</p>
            </div>
            <a
              href="/gallery"
              className="focus-ring rounded-full bg-brand-600 px-4 py-2 font-label text-label-sm uppercase text-white transition-colors duration-300 hover:bg-brand-700"
            >
              Coba lagi
            </a>
          </div>
        ) : (
          <>
            {items.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <p className="font-body text-body-sm text-ink-variant">
                  <span className="font-semibold text-ink">{items.length}</span> momen
                  terdokumentasi
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-label text-label-sm uppercase text-brand-700">
                  <Icon name="search" size={14} />
                  Klik foto untuk memperbesar
                </span>
              </div>
            )}
            <GalleryMasonry items={items} priorityCount={3} />
          </>
        )}
      </Container>
    </>
  );
}
