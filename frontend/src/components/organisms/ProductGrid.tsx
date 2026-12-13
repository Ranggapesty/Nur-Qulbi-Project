import { ProductCard } from "@/components/molecules/ProductCard";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Spinner } from "@/components/atoms/Spinner";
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
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Memuat produk" />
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
