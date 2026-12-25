import { ProductCard } from "@/components/molecules/ProductCard";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Reveal } from "@/components/atoms/Reveal";
import { Product } from "@/types/database";

export interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ProductGrid({
  products,
  loading,
  emptyTitle = "Produk tidak ditemukan",
  emptyDescription = "Coba kategori lain atau periksa kembali nanti.",
}: ProductGridProps) {
  if (loading) {
    return (
      <div aria-busy="true">
        <span className="sr-only" role="status">
          Memuat produk
        </span>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft"
            >
              <div className="skeleton aspect-[4/3] w-full rounded-none" />
              <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-3.5 w-full" />
                <div className="skeleton h-3.5 w-4/5" />
                <div className="mt-auto flex items-end justify-between gap-4 border-t border-hairline pt-3">
                  <div className="space-y-2">
                    <div className="skeleton h-3 w-16" />
                    <div className="skeleton h-3 w-20" />
                  </div>
                  <div className="skeleton h-6 w-24" />
                </div>
                <div className="skeleton mt-1 h-9 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {products.map((product, index) => (
        <Reveal key={product.id} delay={Math.min(index * 55, 330)}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
