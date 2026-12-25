"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Reveal } from "@/components/atoms/Reveal";
import { ImageLightbox, LightboxItem } from "@/components/molecules/ImageLightbox";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { GALLERY_ASPECTS } from "@/components/organisms/GalleryMasonry";
import { Certificate, GalleryItem } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

type Tab = "gallery" | "certificates";

export interface CredibilitySectionProps {
  certificates: Certificate[];
  gallery: GalleryItem[];
}

export function CredibilitySection({ certificates, gallery }: CredibilitySectionProps) {
  const [tab, setTab] = useState<Tab>("gallery");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const hasGallery = gallery.some((item) => getMediaUrl(item.imageUrl));
  const hasCertificates = certificates.some((item) => getMediaUrl(item.imageUrl));

  useEffect(() => {
    function applyHash() {
      const hash = window.location.hash.replace("#", "");
      if (hash === "sertifikat" || hash === "certificates") setTab("certificates");
      if (hash === "galeri" || hash === "gallery") setTab("gallery");
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  function selectTab(next: Tab) {
    setTab(next);
    window.history.replaceState(null, "", next === "gallery" ? "#galeri" : "#sertifikat");
  }

  const galleryLightboxIndex = useMemo(() => {
    const map = new Map<string, number>();
    let nextIndex = 0;
    for (const item of gallery) {
      if (getMediaUrl(item.imageUrl)) {
        map.set(item.id, nextIndex);
        nextIndex += 1;
      }
    }
    return map;
  }, [gallery]);

  const certificateLightboxIndex = useMemo(() => {
    const map = new Map<string, number>();
    let nextIndex = 0;
    for (const item of certificates) {
      if (getMediaUrl(item.imageUrl)) {
        map.set(item.id, nextIndex);
        nextIndex += 1;
      }
    }
    return map;
  }, [certificates]);

  const lightboxItems = useMemo<LightboxItem[]>(() => {
    if (tab === "gallery") {
      return gallery.flatMap<LightboxItem>((item) => {
        const src = getMediaUrl(item.imageUrl);
        if (!src) return [];
        return [
          {
            src,
            alt: item.caption ?? "Foto galeri Nur'Qulbi",
            caption: item.caption,
          },
        ];
      });
    }

    return certificates.flatMap<LightboxItem>((item) => {
      const src = getMediaUrl(item.imageUrl);
      if (!src) return [];
      return [
        {
          src,
          alt: item.title,
          caption: [item.title, item.issuer].filter(Boolean).join(" · "),
        },
      ];
    });
  }, [certificates, gallery, tab]);

  if (!hasGallery && !hasCertificates) return null;

  const tabs: Array<{ value: Tab; label: string; count: number; icon: "image" | "verified" }> = [
    { value: "gallery", label: "Galeri pembeli", count: gallery.length, icon: "image" },
    { value: "certificates", label: "Sertifikat", count: certificates.length, icon: "verified" },
  ];

  return (
    <section
      id="galeri"
      aria-labelledby="credibility-title"
      className="relative overflow-hidden bg-canvas"
    >
      <span id="sertifikat" aria-hidden className="absolute top-0 scroll-mt-24" />
      <div className="relative mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-lg md:py-16 lg:px-gutter-xl lg:py-20">
        <Reveal>
          <SectionHeading
            id="credibility-title"
            eyebrow="Bukti & dokumentasi"
            title="Momen nyata, kualitas yang bisa dicek."
            description="Lihat dokumentasi pesanan pelanggan dan sertifikasi resmi yang kami pegang."
            align="center"
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-6 flex justify-center">
            <div
              role="tablist"
              aria-label="Pilih galeri atau sertifikat"
              className="inline-flex max-w-full overflow-x-auto rounded-full border border-hairline bg-white p-1 shadow-soft scrollbar-none"
            >
              {tabs.map((item) => {
                const active = tab === item.value;
                const disabled =
                  (item.value === "gallery" && !hasGallery) ||
                  (item.value === "certificates" && !hasCertificates);
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    id={`credibility-tab-${item.value}`}
                    aria-selected={active}
                    aria-controls={`credibility-panel-${item.value}`}
                    disabled={disabled}
                    onClick={() => selectTab(item.value)}
                    className={`focus-ring inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-label text-label-sm uppercase transition-all duration-300 active:scale-95 ${
                      active
                        ? "bg-brand-600 text-white shadow-soft"
                        : "text-ink-variant hover:bg-brand-50 hover:text-brand-700"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <Icon name={item.icon} size={15} />
                    {item.label}
                    <span
                      className={`rounded-full px-1.5 text-[11px] font-bold ${
                        active ? "bg-white/20 text-white" : "bg-warmstone text-ink-variant"
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <Reveal delay={140} className="mt-7">
          <div
            key={tab}
            role="tabpanel"
            id={`credibility-panel-${tab}`}
            aria-labelledby={`credibility-tab-${tab}`}
            className="animate-tab-in"
          >
            {tab === "gallery" ? (
              <div className="columns-2 gap-3 md:gap-4 lg:columns-3 [&>*]:mb-3 md:[&>*]:mb-4">
                {gallery.map((item, index) => {
                  const imageUrl = getMediaUrl(item.imageUrl);
                  const aspectClass = GALLERY_ASPECTS[index % GALLERY_ASPECTS.length];
                  return (
                    <figure
                      key={item.id}
                      data-spotlight
                      className="spotlight-card group relative break-inside-avoid rounded-2xl border border-hairline bg-white shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft-lg"
                    >
                      <button
                        type="button"
                        disabled={!imageUrl}
                        onClick={() => {
                          if (!imageUrl) return;
                          setLightboxIndex(galleryLightboxIndex.get(item.id) ?? null);
                        }}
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
                              loading="lazy"
                              className={`${aspectClass} w-full object-cover transition-transform duration-700 ease-surface-enter group-hover:scale-[1.08]`}
                            />
                          ) : (
                            <div
                              className={`${aspectClass} grid w-full place-items-center font-body text-body-sm text-ink-variant`}
                            >
                              Foto tidak tersedia
                            </div>
                          )}
                          <span className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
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
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {certificates.map((item) => {
                  const imageUrl = getMediaUrl(item.imageUrl);
                  const meta = [item.issuer, item.issuedYear ? `Tahun ${item.issuedYear}` : null]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <figure
                      key={item.id}
                      data-spotlight
                      className="spotlight-card group rounded-2xl border border-hairline bg-white shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft-lg"
                    >
                      <button
                        type="button"
                        disabled={!imageUrl}
                        onClick={() => {
                          if (!imageUrl) return;
                          setLightboxIndex(certificateLightboxIndex.get(item.id) ?? null);
                        }}
                        aria-label={`Perbesar sertifikat ${item.title}`}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-warmstone">
                          {imageUrl ? (
                            <ResponsiveImage
                              src={imageUrl}
                              mediaPath={item.imageUrl}
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-surface-enter group-hover:scale-[1.08]"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-brand-600">
                              <Icon name="verified" size={44} />
                            </div>
                          )}
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-label text-label-sm uppercase text-brand-700 shadow-soft">
                            Tersertifikasi
                          </span>
                        </div>
                        <figcaption className="p-4">
                          <h3 className="font-headline text-title-md font-bold text-ink">
                            {item.title}
                          </h3>
                          {meta && (
                            <p className="mt-0.5 font-body text-body-sm text-ink-variant">{meta}</p>
                          )}
                        </figcaption>
                      </button>
                    </figure>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>
      </div>

      {lightboxIndex !== null && lightboxItems.length > 0 && (
        <ImageLightbox
          items={lightboxItems}
          index={Math.min(lightboxIndex, lightboxItems.length - 1)}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}
