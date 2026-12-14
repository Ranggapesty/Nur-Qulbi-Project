"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/molecules/ProductCard";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ProductOrderDialog } from "@/components/organisms/ProductOrderDialog";
import { PUBLIC_PRODUCT_CATEGORIES } from "@/lib/constants";
import { Product } from "@/types/database";

export interface ProductShowcaseProps {
  products: Product[];
  loading?: boolean;
  error?: string | null;
}

export function ProductShowcase({ products, loading, error }: ProductShowcaseProps) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categories = useMemo(
    () =>
      PUBLIC_PRODUCT_CATEGORIES.filter((option) =>
        products.some((product) => product.category === option.value)
      ),
    [products]
  );

  useEffect(() => {
    function onSearch(event: Event) {
      const term = (event as CustomEvent<string>).detail?.trim() ?? "";
      setSearch(term.toLowerCase());
      setCategory("all");
    }

    window.addEventListener("nurqulbi:search", onSearch);
    return () => window.removeEventListener("nurqulbi:search", onSearch);
  }, []);

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory = category === "all" || product.category === category;
        const matchesSearch =
          !search ||
          product.name.toLowerCase().includes(search) ||
          (product.description ?? "").toLowerCase().includes(search);
        return matchesCategory && matchesSearch;
      }),
    [category, products, search]
  );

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
            description="Dari snack dan nasi kotak hingga kue kering, catering, dan paket acara. Pilih menu, lalu detailnya diteruskan ke WhatsApp."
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
            <nav aria-label="Filter kategori produk" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              <button
                type="button"
                aria-pressed={category === "all"}
                onClick={() => setCategory("all")}
                className={`focus-ring shrink-0 rounded-full px-4 py-2 font-label text-label-sm uppercase transition-all duration-300 ${
                  category === "all"
                    ? "bg-brand-600 text-white shadow-soft"
                    : "border border-hairline bg-white text-ink-variant hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                }`}
              >
                Semua
              </button>
              {categories.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={category === option.value}
                  onClick={() => setCategory(option.value)}
                  className={`focus-ring shrink-0 rounded-full px-4 py-2 font-label text-label-sm uppercase transition-all duration-300 ${
                    category === option.value
                      ? "bg-brand-600 text-white shadow-soft"
                      : "border border-hairline bg-white text-ink-variant hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </nav>
          </Reveal>
        )}

        {error && products.length === 0 ? (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 px-6 py-5 font-body text-body-md text-red-700">
            {error}
          </p>
        ) : products.length === 0 ? (
          <p className="mt-6 rounded-xl bg-white px-6 py-12 text-center font-body text-body-md text-ink-variant shadow-soft">
            Belum ada produk yang dipublikasikan.
          </p>
        ) : visibleProducts.length === 0 ? (
          <p role="status" className="mt-6 rounded-xl bg-white px-6 py-12 text-center font-body text-body-md text-ink-variant shadow-soft">
            Tidak ada produk yang cocok dengan pencarian.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visibleProducts.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index * 55, 330)}>
                <ProductCard product={product} onOrder={setSelectedProduct} />
              </Reveal>
            ))}
          </div>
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

