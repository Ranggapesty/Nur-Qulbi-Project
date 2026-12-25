"use client";

import { useEffect, useMemo, useState } from "react";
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
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q") ?? "";
    const initialCategory = params.get("category") ?? "";
    setSearch(initialQuery);
    setDebouncedSearch(initialQuery);
    if (
      PUBLIC_PRODUCT_CATEGORY_VALUES.some((value) => value === initialCategory)
    ) {
      setCategory(initialCategory);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [ready, search]);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    const term = search.trim();
    if (term) url.searchParams.set("q", term);
    else url.searchParams.delete("q");
    if (category) url.searchParams.set("category", category);
    else url.searchParams.delete("category");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [category, ready, search]);

  const { products, loading, error } = useProducts({
    search: debouncedSearch,
    enabled: ready,
  });

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          PUBLIC_PRODUCT_CATEGORY_VALUES.some((value) => value === product.category) &&
          (!category || product.category === category)
      ),
    [category, products]
  );

  const hasActiveFilter = Boolean(search.trim() || category);

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
  }

  return (
    <>
      <PageBanner
        title="Katalog Produk"
        description="Pilih menu catering atau snack favorit Anda, lalu pesan langsung melalui WhatsApp."
      />

      <Container className="py-8 md:py-10">
        <div className="surface-card mb-5 space-y-3 p-3.5 sm:p-4">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => {
              setSearch("");
              setDebouncedSearch("");
            }}
            placeholder="Cari produk..."
            aria-label="Cari produk"
            className="[&_input]:h-11 [&_input]:rounded-full [&_input]:border-hairline [&_input]:bg-canvas focus-within:[&_input]:border-brand-400"
          />

          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => setCategory("")}
              aria-pressed={category === ""}
              className={cn(
                "focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm uppercase transition-all duration-300 active:scale-95",
                category === ""
                  ? "bg-brand-600 text-white shadow-soft"
                  : "border border-hairline bg-white text-ink-variant hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              Semua
            </button>
            {PUBLIC_PRODUCT_CATEGORIES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(category === item.value ? "" : item.value)}
                aria-pressed={category === item.value}
                className={cn(
                  "focus-ring shrink-0 rounded-full px-3.5 py-1.5 font-label text-label-sm uppercase transition-all duration-300 active:scale-95",
                  category === item.value
                    ? "bg-brand-600 text-white shadow-soft"
                    : "border border-hairline bg-white text-ink-variant hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p
            role="status"
            aria-live="polite"
            className="font-body text-body-sm text-ink-variant"
          >
            {!ready || loading
              ? "Memuat produk..."
              : `${visibleProducts.length} produk ditemukan`}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilter && !loading && (
              <button
                type="button"
                onClick={resetFilters}
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-1 font-label text-label-sm uppercase text-ink-variant transition-colors duration-300 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                <Icon name="close" size={12} />
                Reset filter
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-label text-label-sm uppercase text-brand-700">
              <Icon name="whatsapp" size={15} />
              Order via WhatsApp
            </span>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 font-body text-body-sm text-red-700">
            {error}
          </p>
        )}

        <div key={category} className="animate-tab-in">
          <ProductGrid products={visibleProducts} loading={!ready || loading} />
        </div>
      </Container>
    </>
  );
}
