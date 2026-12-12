"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/molecules/ProductCard";
import { Spinner } from "@/components/atoms/Spinner";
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
        className="mx-auto max-w-7xl px-gutter-md py-10 md:px-gutter-lg md:py-14 lg:px-gutter-xl lg:py-16"
      >
        <header className="mb-8 max-w-3xl">
          <span className="font-label text-label-sm uppercase tracking-widest text-brand-600">
            Pilihan untuk menemani momenmu
          </span>
          <h2
            id="product-showcase-title"
            className="mt-2 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Snack &amp; nasi kotak
          </h2>
          <p className="mt-3 max-w-2xl font-body text-body-md text-ink-variant">
            Pilih menu dan jumlah pesanan. Detailnya akan diteruskan ke WhatsApp untuk
            dikonfirmasi langsung dengan admin.
          </p>
        </header>

        {products.length > 0 && (
          <nav aria-label="Filter kategori produk" className="mb-8 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`rounded-full px-4 py-2 font-label text-label-sm uppercase transition-colors ${
                category === "all"
                  ? "bg-brand-600 text-white"
                  : "bg-warmstone text-ink hover:bg-mint"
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
                className={`rounded-full px-4 py-2 font-label text-label-sm uppercase transition-colors ${
                  category === option.value
                    ? "bg-brand-600 text-white"
                    : "bg-warmstone text-ink hover:bg-mint"
                }`}
              >
                {option.label}
              </button>
            ))}
          </nav>
        )}

        {error && products.length === 0 ? (
          <p role="alert" className="rounded-xl bg-red-50 px-6 py-5 font-body text-body-md text-red-700">
            {error}
          </p>
        ) : products.length === 0 ? (
          <p className="rounded-xl bg-warmstone px-6 py-12 text-center font-body text-body-md text-ink-variant">
            Belum ada produk yang dipublikasikan.
          </p>
        ) : visibleProducts.length === 0 ? (
          <p role="status" className="rounded-xl bg-warmstone px-6 py-12 text-center font-body text-body-md text-ink-variant">
            Tidak ada produk yang cocok dengan pencarian.
          </p>
        ) : (
          <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOrder={setSelectedProduct}
              />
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
