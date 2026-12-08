import Link from "next/link";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { formatRupiah } from "@/lib/utils";
import { Product } from "@/types/database";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card-3d-stone flex flex-col overflow-hidden rounded-xl bg-warmstone text-ink"
    >
      <div className="relative m-6 mb-0 flex justify-center">
        <div className="dish-3d relative h-44 w-44 overflow-hidden rounded-full ring-4 ring-white bg-white">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-brand-600">
              <Icon name="image" size={36} />
            </div>
          )}
        </div>
        {product.category && (
          <span className="absolute left-0 top-0">
            <Badge tone="brand">{product.category.replace("-", " ")}</Badge>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-center font-headline text-headline-md text-balance">{product.name}</h3>
        {product.description && (
          <p className="line-clamp-2 text-center font-body text-body-sm text-ink-variant">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-1 border-t border-outline-variant/40 pt-3">
          <span className="label-caps text-ink-variant">Info Paket</span>
          <div className="flex items-center justify-between font-body text-body-sm text-ink-variant">
            <span>Harga</span>
            <span className="font-mono text-mono-sm tabular-nums text-ink">
              {formatRupiah(product.price)}
            </span>
          </div>
        </div>

        <span className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-white transition-colors duration-state-change group-hover:bg-brand-700">
          Lihat Detail Menu
        </span>
      </div>
    </Link>
  );
}
