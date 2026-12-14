"use client";

import { useMemo, useState } from "react";
import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { ProductGrid } from "@/components/organisms/ProductGrid";
import { SearchBar } from "@/components/molecules/SearchBar";
import { Icon } from "@/components/atoms/Icon";
import { useProducts } from "@/features/products/hooks/useProducts";
import { PUBLIC_PRODUCT_CATEGORIES, PUBLIC_PRODUCT_CATEGORY_VALUES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function ProductsPage() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  const { products, loading, error } = useProducts({ search });
  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          PUBLIC_PRODUCT_CATEGORY_VALUES.some((value) => value === product.category) &&
          (!category || product.category === category)
      ),
    [category, products]
  );

  return (
    <>
      <PageBanner
        title="Katalog Produk"
        description="Snack, nasi kotak, kue kering, catering, dan paket acara. Pilih menu lalu pesan langsung melalui WhatsApp."
      />

      <Container className="py-8 md:py-10">
        <div className="surface-card mb-5 space-y-3 p-3.5 sm:p-4">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            aria-label="Cari produk"
            className="[&_input]:h-11 [&_input]:rounded-full [&_input]:border-hairline [&_input]:bg-canvas [&_input]:pl-10 focus-within:[&_input]:border-brand-400"
          />

          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={cn(
                "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm uppercase transition-all duration-300",
                category === ""
                  ? "bg-brand-600 text-white shadow-soft"
                  : "border border-hairline bg-white text-ink-variant hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              Semua
            </button>
            {PUBLIC_PRODUCT_CATEGORIES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(category === item.value ? "" : item.value)}
                className={cn(
                  "focus-ring shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm uppercase transition-all duration-300",
                  category === item.value
                    ? "bg-brand-600 text-white shadow-soft"
                    : "border border-hairline bg-white text-ink-variant hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-body-sm text-ink-variant">
            {loading ? "Memuat produk..." : `${visibleProducts.length} produk ditemukan`}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-label text-label-sm uppercase text-brand-700">
            <Icon name="whatsapp" size={15} />
            Order via WhatsApp
          </span>
        </div>

        {error && (
          <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 font-body text-body-sm text-red-700">
            {error}
          </p>
        )}

        <ProductGrid products={visibleProducts} loading={loading} />
      </Container>
    </>
  );
}
