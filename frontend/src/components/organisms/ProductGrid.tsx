import { ProductCard } from "@/components/molecules/ProductCard";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Spinner } from "@/components/atoms/Spinner";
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
  emptyTitle = "No products found",
  emptyDescription = "Try another category or check back later.",
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Loading products" />
      </div>
    );
  }

  if (products.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
