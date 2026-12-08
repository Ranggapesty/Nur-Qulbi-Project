"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { Spinner } from "@/components/atoms/Spinner";
import { formatRupiah, cn } from "@/lib/utils";
import { Product } from "@/types/database";
import { useDetailModal } from "@/features/showcase/detailModal";

export interface ProductShowcaseProps {
  products: Product[];
  loading?: boolean;
}

const PILLS = [
  { label: "Prasmanan", categories: ["buffet"] },
  { label: "Nasi Box", categories: ["boxed-meal"] },
  { label: "Snack Box", categories: ["snack", "dry-cake"] },
] as const;

function pillIndexFor(product: Product | null): number {
  if (!product) return -1;
  return PILLS.findIndex((p) =>
    (p.categories as readonly string[]).includes(product.category ?? "")
  );
}

/**
 * Showcase sesuai referensi stitch (laptop/tablet/mobile):
 * - 3 pill statis: Prasmanan / Nasi Box / Snack Box (tanpa "Semua")
 * - pill MEMILIH kartu featured (semua kartu tetap tampil)
 * - mobile & tablet: kartu featured di urutan pertama; laptop: posisi ke-2
 */
export function ProductShowcase({ products, loading }: ProductShowcaseProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { open } = useDetailModal();

  // Default featured = kartu ke-2 (referensi activeIdx = 1)
  useEffect(() => {
    if (activeId === null && products.length > 0) {
      setActiveId(products[Math.min(1, products.length - 1)].id);
    }
  }, [products, activeId]);

  // Header searchbar → pilih paket yang cocok
  useEffect(() => {
    function onSearch(e: Event) {
      const term = (e as CustomEvent<string>).detail?.trim().toLowerCase();
      if (!term) return;
      const match = products.find(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.description ?? "").toLowerCase().includes(term)
      );
      if (match) setActiveId(match.id);
    }
    window.addEventListener("nurqulbi:search", onSearch);
    return () => window.removeEventListener("nurqulbi:search", onSearch);
  }, [products]);

  const featured =
    products.find((p) => p.id === activeId) ?? products[0] ?? null;
  const featuredIndex = featured
    ? products.findIndex((p) => p.id === featured.id)
    : -1;

  // Urutan DOM: [kartu1, featured, kartu3, kartu4] → tampilan laptop.
  // CSS order-first (di bawah lg) menarik featured ke depan untuk mobile/tablet.
  const ordered = useMemo(() => {
    if (!featured || products.length <= 1) return products;
    const rest = products.filter((p) => p.id !== featured.id);
    const mid = Math.min(1, rest.length);
    return [...rest.slice(0, mid), featured, ...rest.slice(mid)];
  }, [products, featured]);

  function cycle(dir: -1 | 1) {
    if (products.length === 0) return;
    const next = (featuredIndex + dir + products.length) % products.length;
    setActiveId(products[next].id);
  }

  function selectPill(index: number) {
    const match = products.find((p) =>
      (PILLS[index].categories as readonly string[]).includes(
        p.category ?? ""
      )
    );
    if (match) setActiveId(match.id);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Memuat produk" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl bg-warmstone px-6 py-16 text-center">
        <p className="font-headline text-headline-md text-ink">Menu segera hadir</p>
        <p className="mt-2 font-body text-body-md text-ink-variant">
          Produk akan tampil di sini setelah diperbarui oleh tim kami.
        </p>
      </div>
    );
  }

  const activePill = pillIndexFor(featured);

  return (
    <section id="paket" aria-label="Pilihan Paket Catering" className="pt-gutter-sm md:pt-gutter-md">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-10 lg:mb-16">
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="tablist"
          aria-label="Kategori paket"
        >
          {PILLS.map((pill, i) => (
            <button
              key={pill.label}
              type="button"
              role="tab"
              aria-selected={activePill === i}
              onClick={() => selectPill(i)}
              className={cn(
                "rounded-full px-gutter-md py-gutter-xs font-label text-label-sm uppercase transition-colors duration-state-change ease-state-change",
                activePill === i
                  ? "bg-brand-600 text-white"
                  : "bg-warmstone text-ink hover:bg-mint"
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <span className="hidden lg:inline font-body text-body-sm text-ink-variant">
          Klik kartu atau panah untuk memilih paket utama
        </span>
      </div>

      {/* Card scene */}
      <div className="scene-3d grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-end gap-x-gutter-lg gap-y-20 lg:gap-y-24">
        {ordered.map((product) => {
          const isFeatured = featured?.id === product.id;
          return isFeatured ? (
            <FeaturedCard
              key={product.id}
              product={product}
              onCycle={cycle}
              onDetail={() => open(product)}
            />
          ) : (
            <StoneCard key={product.id} product={product} onSelect={() => setActiveId(product.id)} />
          );
        })}
      </div>
    </section>
  );
}

function StoneCard({ product, onSelect }: { product: Product; onSelect: () => void }) {
  return (
    <article
      onClick={onSelect}
      className="card-3d-stone cursor-pointer rounded-xl bg-warmstone text-ink p-gutter-lg pt-16 md:pt-20 flex flex-col gap-gutter-md"
    >
      <div className="flex justify-center">
        <DishImage product={product} className="h-36 w-36 -mt-32 md:h-40 md:w-40 md:-mt-36" />
      </div>
      <header className="text-center">
        <h2 className="font-headline text-headline-md text-ink text-balance">{product.name}</h2>
      </header>
      <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant/40">
        <span className="hidden md:block font-label text-label-sm text-ink-variant">Info Paket</span>
        <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
          <span>Min. Order</span>
          <span className="font-mono text-mono-sm tabular-nums text-ink">
            {product.minOrder != null ? `${product.minOrder} Porsi` : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
          <span>Kalori</span>
          <span className="font-mono text-mono-sm tabular-nums text-ink">
            {product.calories != null ? `${product.calories} kkal` : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
          <span>Harga</span>
          <span className="font-mono text-mono-sm tabular-nums text-ink">
            {product.price != null ? formatRupiah(product.price) : "—"}
          </span>
        </div>
      </div>
    </article>
  );
}

function FeaturedCard({
  product,
  onCycle,
  onDetail,
}: {
  product: Product;
  onCycle: (dir: -1 | 1) => void;
  onDetail: () => void;
}) {
  return (
    <article
      id="featured-card"
      className="order-first lg:order-none card-3d-emerald relative rounded-xl bg-brand-600 text-white p-gutter-lg pt-16 md:pt-20 flex flex-col gap-gutter-md overflow-visible"
    >
      {/* soft emerald star pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden opacity-15"
      >
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="emerald-stars" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M22 4L25 17L38 22L25 27L22 40L19 27L6 22L19 17Z" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#emerald-stars)" />
        </svg>
      </div>

      <div className="relative z-10 flex items-center justify-between -mt-32 md:-mt-36 mb-gutter-xs">
        <button
          type="button"
          onClick={() => onCycle(-1)}
          aria-label="Paket sebelumnya"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-white hover:bg-brand-700 transition-colors duration-state-change"
        >
          <Icon name="chevron-left" size={22} />
        </button>

        <DishImage
          product={product}
          featured
          className="h-36 w-36 md:h-40 md:w-40 lg:h-44 lg:w-44 animate-float-slow"
        />

        <button
          type="button"
          onClick={() => onCycle(1)}
          aria-label="Paket berikutnya"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-white hover:bg-brand-700 transition-colors duration-state-change"
        >
          <Icon name="chevron-right" size={22} />
        </button>
      </div>

      <header className="relative z-10 flex items-start justify-between gap-gutter-sm">
        <h2 className="font-headline text-headline-lg text-white text-balance">{product.name}</h2>
      </header>

      <div className="relative z-10 flex flex-col gap-gutter-xs">
        <label className="flex items-center justify-between border-b border-white/30 py-gutter-sm text-white">
          <span className="font-body text-body-md text-white">Porsi</span>
          <select
            aria-label="Pilih jumlah porsi"
            className="bg-transparent border-0 text-right font-body text-body-sm text-white focus:ring-0 pr-6 cursor-pointer"
          >
            <option value="25" className="text-ink">25 Orang</option>
            <option value="50" className="text-ink">50 Orang</option>
            <option value="100" className="text-ink">100 Orang</option>
          </select>
        </label>

        <label className="flex items-center justify-between border-b border-white/30 py-gutter-sm text-white">
          <span className="font-body text-body-md text-white">Nasi</span>
          <select
            aria-label="Pilih jenis nasi"
            className="bg-transparent border-0 text-right font-body text-body-sm text-white focus:ring-0 pr-6 cursor-pointer"
          >
            <option value="Nasi Putih" className="text-ink">Nasi Putih</option>
            <option value="Nasi Kuning" className="text-ink">Nasi Kuning</option>
            <option value="Nasi Uduk" className="text-ink">Nasi Uduk</option>
          </select>
        </label>

        <label className="flex items-center justify-between py-gutter-sm text-white">
          <span className="font-body text-body-md text-white">Lauk</span>
          <select
            aria-label="Pilih lauk utama"
            className="bg-transparent border-0 text-right font-body text-body-sm text-white focus:ring-0 pr-6 cursor-pointer"
          >
            <option value="Rendang & Sate" className="text-ink">Rendang &amp; Sate</option>
            <option value="Ayam Bakar" className="text-ink">Ayam Bakar</option>
            <option value="Empal Gentong" className="text-ink">Empal Gentong</option>
          </select>
        </label>
      </div>

      <footer className="relative z-10 pt-gutter-sm">
        <button
          type="button"
          onClick={onDetail}
          className="w-full inline-flex items-center justify-center rounded-full bg-white text-ink px-gutter-lg py-gutter-md font-label text-label-sm uppercase shadow-sm transition-colors duration-state-change ease-state-change hover:bg-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          LIHAT DETAIL MENU
        </button>
      </footer>
    </article>
  );
}

function DishImage({
  product,
  featured,
  className,
}: {
  product: Product;
  featured?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "dish-3d relative overflow-hidden rounded-full ring-4 ring-white bg-white",
        className
      )}
    >
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-mint text-brand-600">
          <Icon name="image" size={featured ? 44 : 36} />
        </div>
      )}
    </div>
  );
}
