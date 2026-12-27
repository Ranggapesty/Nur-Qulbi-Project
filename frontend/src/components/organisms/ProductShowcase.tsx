"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/molecules/ProductCard";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { StatusAlert } from "@/components/molecules/StatusAlert";
import { ProductOrderDialog } from "@/components/organisms/ProductOrderDialog";
import { PUBLIC_PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Product } from "@/types/database";

const MAX_HOME_PRODUCTS = 6;

export interface ProductShowcaseProps {
  products: Product[];
  loading?: boolean;
  error?: string | null;
}

export function ProductShowcase({ products, loading, error }: ProductShowcaseProps) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [urlReady, setUrlReady] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categories = useMemo(
    () =>
      PUBLIC_PRODUCT_CATEGORIES.filter((option) =>
        products.some((product) => product.category === option.value)
      ),
    [products]
  );

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get("q") ?? "";
    if (initialQuery.trim()) {
      setSearch(initialQuery.trim());
      setCategory("all");
    }
    setUrlReady(true);

    function onSearch(event: Event) {
      const term = (event as CustomEvent<string>).detail?.trim() ?? "";
      setSearch(term);
      setCategory("all");
    }

    window.addEventListener("nurqulbi:search", onSearch);
    return () => window.removeEventListener("nurqulbi:search", onSearch);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    const url = new URL(window.location.href);
    const term = search.trim();
    if (term) url.searchParams.set("q", term);
    else url.searchParams.delete("q");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [search, urlReady]);

  const keyword = search.trim().toLowerCase();

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory =
          category === "all" || product.category === category;
        const categoryLabel =
          PUBLIC_PRODUCT_CATEGORIES.find(
            (option) => option.value === product.category
          )?.label.toLowerCase() ?? "";
        const matchesSearch =
          !keyword ||
          product.name.toLowerCase().includes(keyword) ||
          (product.description ?? "").toLowerCase().includes(keyword) ||
          categoryLabel.includes(keyword);
        return matchesCategory && matchesSearch;
      }),
    [category, keyword, products]
  );

  const hasActiveFilter = Boolean(keyword) || category !== "all";
  const displayedProducts = visibleProducts.slice(0, MAX_HOME_PRODUCTS);
  const hasMoreProducts = visibleProducts.length > MAX_HOME_PRODUCTS;

  function resetFilters() {
    setSearch("");
    setCategory("all");
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" label="Memuat produk" />
      </div>
    );
  }

  return (
    <>
      <section
        id="paket"
        aria-labelledby="product-showcase-title"
        className="mx-auto max-w-7xl scroll-mt-24 px-gutter-md py-10 md:px-gutter-lg md:py-14 lg:px-gutter-xl lg:py-16"
      >
        <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="product-showcase-title"
            eyebrow="Pilihan untuk menemani momenmu"
            title="Menu lengkap kami."
            description="Pilih menu catering atau snack favorit Anda, lalu detailnya diteruskan ke WhatsApp."
          />
          <Link
            href="/products"
            className="focus-ring inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-hairline bg-white px-4 py-2.5 font-label text-label-sm uppercase text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 md:self-auto"
          >
            Lihat katalog lengkap
            <Icon name="arrow-right" size={15} />
          </Link>
        </Reveal>

        {products.length > 0 && (
          <Reveal delay={80} className="mt-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-white/85 p-3 shadow-soft md:flex-row md:items-center md:justify-between">
              <nav
                aria-label="Filter kategori produk"
                className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
              >
                <button
                  type="button"
                  aria-pressed={category === "all"}
                  onClick={() => setCategory("all")}
                  className={cn(
                    "focus-ring shrink-0 rounded-full px-4 py-2 font-label text-label-sm uppercase transition-all duration-300 active:scale-95",
                    category === "all"
                      ? "bg-brand-600 text-white shadow-soft"
                      : "border border-hairline bg-white text-ink-variant hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                  )}
                >
                  Semua
                </button>
                {categories.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={category === option.value}
                    onClick={() => setCategory(option.value)}
                    className={cn(
                      "focus-ring shrink-0 rounded-full px-4 py-2 font-label text-label-sm uppercase transition-all duration-300 active:scale-95",
                      category === option.value
                        ? "bg-brand-600 text-white shadow-soft"
                        : "border border-hairline bg-white text-ink-variant hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </nav>

              <div className="relative w-full md:max-w-xs">
                <label htmlFor="homepage-menu-search" className="sr-only">
                  Cari menu di katalog
                </label>
                <Icon
                  name="search"
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-variant"
                />
                <input
                  id="homepage-menu-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari menu catering atau snack..."
                  className="w-full rounded-full border border-hairline bg-canvas py-2.5 pl-10 pr-10 font-body text-body-sm text-ink transition-colors duration-300 placeholder:text-ink-variant focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-variant transition-colors hover:bg-warmstone hover:text-ink"
                  >
                    <Icon name="close" size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-2 px-1">
              <p
                role="status"
                aria-live="polite"
                className="font-body text-body-sm text-ink-variant"
              >
                {keyword && !hasMoreProducts ? (
                  <>
                    <span className="font-semibold text-ink">
                      {visibleProducts.length}
                    </span>{" "}
                    menu cocok dengan{" "}
                    <span className="font-semibold text-brand-700">
                      &ldquo;{search.trim()}&rdquo;
                    </span>
                  </>
                ) : keyword ? (
                  <>
                    Menampilkan{" "}
                    <span className="font-semibold text-ink">
                      {displayedProducts.length}
                    </span>{" "}
                    dari{" "}
                    <span className="font-semibold text-ink">
                      {visibleProducts.length}
                    </span>{" "}
                    menu cocok dengan{" "}
                    <span className="font-semibold text-brand-700">
                      &ldquo;{search.trim()}&rdquo;
                    </span>
                  </>
                ) : (
                  <>
                    Menampilkan{" "}
                    <span className="font-semibold text-ink">
                      {displayedProducts.length}
                    </span>{" "}
                    dari {visibleProducts.length} menu
                  </>
                )}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="focus-ring inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-[11px] uppercase text-brand-700 transition-colors hover:bg-brand-50"
                >
                  <Icon name="close" size={12} />
                  Reset filter
                </button>
              )}
            </div>
          </Reveal>
        )}

        {error && products.length === 0 ? (
          <StatusAlert tone="error" className="mt-6 px-6 py-5 text-body-md">{error}</StatusAlert>
        ) : products.length === 0 ? (
          <p className="mt-6 rounded-xl bg-white px-6 py-12 text-center font-body text-body-md text-ink-variant shadow-soft">
            Belum ada produk yang dipublikasikan.
          </p>
        ) : visibleProducts.length === 0 ? (
          <div
            role="status"
            className="mt-6 flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-12 text-center shadow-soft"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Icon name="search" size={20} />
            </span>
            <div>
              <p className="font-body text-body-md font-semibold text-ink">
                Menu tidak ditemukan.
              </p>
              <p className="mt-1 font-body text-body-sm text-ink-variant">
                Coba kata kunci lain atau reset filter untuk melihat semua menu.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="focus-ring rounded-full bg-brand-600 px-4 py-2 font-label text-label-sm uppercase text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-soft active:scale-95"
            >
              Lihat semua menu
            </button>
          </div>
        ) : (
          <>
            <div
              key={category}
              className="mt-6 grid animate-tab-in gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
            >
              {displayedProducts.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index * 55, 330)}>
                  <ProductCard product={product} onOrder={setSelectedProduct} />
                </Reveal>
              ))}
            </div>
            <Reveal delay={120} className="mt-8 flex justify-center md:mt-10">
              <Link
                href="/products"
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 font-label text-label-sm uppercase text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-soft-lg active:scale-95 sm:w-auto"
              >
                Lihat katalog secara lengkap
                <Icon name="arrow-right" size={15} />
              </Link>
            </Reveal>
          </>
        )}
      </section>

      {selectedProduct && (
        <ProductOrderDialog
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
