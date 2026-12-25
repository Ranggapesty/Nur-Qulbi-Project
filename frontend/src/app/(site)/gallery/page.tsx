"use client";

import { useEffect, useState } from "react";
import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { GALLERY_ASPECTS, GalleryMasonry } from "@/components/organisms/GalleryMasonry";
import { Icon } from "@/components/atoms/Icon";
import { galleryApi } from "@/features/content/services/contentApi";
import { GalleryItem } from "@/types/database";

function GallerySkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Memuat galeri
      </span>
      <div
        aria-hidden="true"
        className="columns-1 gap-3 sm:columns-2 md:gap-4 lg:columns-3 [&>*]:mb-3 md:[&>*]:mb-4"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="break-inside-avoid overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft"
          >
            <div
              className={`skeleton w-full rounded-none ${
                GALLERY_ASPECTS[index % GALLERY_ASPECTS.length]
              }`}
            />
            <div className="space-y-2 p-3.5">
              <div className="skeleton h-3.5 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    galleryApi
      .list()
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <>
      <PageBanner
        title="Galeri"
        description="Dokumentasi produk dan kegiatan Nur'Qulbi."
      />

      <Container className="py-8 md:py-10">
        {loading && <GallerySkeleton />}

        {!loading && error && (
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
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="focus-ring rounded-full bg-brand-600 px-4 py-2 font-label text-label-sm uppercase text-white transition-colors duration-300 hover:bg-brand-700"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!loading && !error && (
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
            <GalleryMasonry items={items} />
          </>
        )}
      </Container>
    </>
  );
}
