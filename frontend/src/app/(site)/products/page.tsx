"use client";

import { useMemo, useState } from "react";
import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { ProductGrid } from "@/components/organisms/ProductGrid";
import { SearchBar } from "@/components/molecules/SearchBar";
import { Button } from "@/components/atoms/Button";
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
        description="Pilih snack dan nasi kotak, lalu pesan langsung melalui WhatsApp."
      />

      <Container className="py-12">
        <div className="mb-8 space-y-4">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            aria-label="Cari produk"
          />

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={category === "" ? "primary" : "outline"}
              onClick={() => setCategory("")}
            >
              Semua
            </Button>
            {PUBLIC_PRODUCT_CATEGORIES.map((c) => (
              <Button
                key={c.value}
                size="sm"
                variant={category === c.value ? "primary" : "outline"}
                onClick={() => setCategory(category === c.value ? "" : c.value)}
                className={cn("capitalize")}
              >
                {c.label}
              </Button>
            ))}
          </div>
        </div>

        {error && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <ProductGrid products={visibleProducts} loading={loading} />
      </Container>
    </>
  );
}
